import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEMO_CROPS,
  DEMO_EXPENSE_PRESET,
  DEMO_FARM_PROFILE,
  DEMO_REMINDERS,
  DEMO_TELUGU_CONVERSATION,
} from '../data/demoData';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../lib/firebase';
import {
  clearOfflineSWCache,
  readCachedConversationsFromSW,
  readCachedFarmSnapshotFromSW,
  readCachedMessagesFromSW,
  syncConversationMessagesToSWCache,
  syncConversationsToSWCache,
  syncFarmSnapshotToSWCache,
} from '../lib/offlineCache';

const STORAGE_LANG_KEY = 'rythuvoice_lang';
const STORAGE_PROFILE_KEY = 'rythuvoice_guest_profile';
const STORAGE_CROPS_KEY = 'rythuvoice_guest_crops';
const STORAGE_REMINDERS_KEY = 'rythuvoice_guest_reminders';
const STORAGE_CONVS_KEY = 'rythuvoice_guest_convs';
const STORAGE_MSGS_KEY = 'rythuvoice_guest_msgs';
const STORAGE_DIAG_KEY = 'rythuvoice_guest_diagnoses';
const STORAGE_EXPENSES_KEY = 'rythuvoice_guest_expenses';

function makeSafeId(prefix) {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function useFarmData() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState(null);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const [language, setLanguageState] = useState(() => {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    return saved === 'te' || saved === 'hi' || saved === 'en' ? saved : 'te';
  });

  const [hasSelectedLanguage, setHasSelectedLanguage] = useState(() => {
    return Boolean(localStorage.getItem(STORAGE_LANG_KEY));
  });

  const [profile, setProfile] = useState(() =>
    loadJson(STORAGE_PROFILE_KEY, {
      uid: 'guest',
      preferredLanguage: 'te',
      village: 'Vijayawada',
      district: 'NTR District',
      state: 'Andhra Pradesh',
      farmSizeAcres: 2.5,
      soilType: 'Black Cotton / Loamy',
      irrigationMethod: 'Drip',
      mainCropsSummary: 'Chilli, Tomato',
      primarySowingDate: '',
      voiceAutoPlay: true,
    })
  );

  const [crops, setCrops] = useState(() => loadJson(STORAGE_CROPS_KEY, []));
  const [reminders, setReminders] = useState(() => loadJson(STORAGE_REMINDERS_KEY, []));
  const [conversations, setConversations] = useState(() => loadJson(STORAGE_CONVS_KEY, []));
  const [guestMessages, setGuestMessages] = useState(() => loadJson(STORAGE_MSGS_KEY, {}));
  const [diagnoses, setDiagnoses] = useState(() => loadJson(STORAGE_DIAG_KEY, []));
  const [expenses, setExpenses] = useState(() => loadJson(STORAGE_EXPENSES_KEY, []));

  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profile));
    }
  }, [profile, user]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem(STORAGE_CROPS_KEY, JSON.stringify(crops));
    }
  }, [crops, user]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem(STORAGE_REMINDERS_KEY, JSON.stringify(reminders));
    }
  }, [reminders, user]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem(STORAGE_DIAG_KEY, JSON.stringify(diagnoses));
    }
  }, [diagnoses, user]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem(STORAGE_EXPENSES_KEY, JSON.stringify(expenses));
    }
  }, [expenses, user]);

  useEffect(() => {
    void syncFarmSnapshotToSWCache({ profile, crops, reminders });
  }, [profile, crops, reminders]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem(STORAGE_CONVS_KEY, JSON.stringify(conversations));
      localStorage.setItem(STORAGE_MSGS_KEY, JSON.stringify(guestMessages));
      for (const [cid, msgs] of Object.entries(guestMessages)) {
        void syncConversationMessagesToSWCache(cid, msgs);
      }
    }
    void syncConversationsToSWCache(conversations);
  }, [conversations, guestMessages, user]);

  // Hydrate offline cache on cold reload
  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.onLine) return;
    let cancelled = false;
    void (async () => {
      if (conversations.length === 0) {
        const cachedConvs = await readCachedConversationsFromSW();
        if (!cancelled && cachedConvs.length > 0) {
          setConversations(cachedConvs);
        }
      }
      if (crops.length === 0 && reminders.length === 0) {
        const snap = await readCachedFarmSnapshotFromSW();
        if (!cancelled && snap) {
          if (snap.crops?.length > 0) setCrops(snap.crops);
          if (snap.reminders?.length > 0) setReminders(snap.reminders);
          if (snap.profile) setProfile(snap.profile);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [conversations.length, crops.length, reminders.length]);

  // Attach Firestore realtime listeners ONLY when authenticated
  useEffect(() => {
    if (!authReady || !user) return;

    const uid = user.uid;
    const userPath = `users/${uid}`;
    const unsubProfile = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          const prefLang =
            d.preferredLanguage === 'te' || d.preferredLanguage === 'hi' || d.preferredLanguage === 'en'
              ? d.preferredLanguage
              : language;
          setProfile({
            uid,
            displayName: typeof d.displayName === 'string' ? d.displayName : user.displayName || '',
            email: typeof d.email === 'string' ? d.email : user.email || '',
            preferredLanguage: prefLang,
            village: typeof d.village === 'string' ? d.village : 'Vijayawada',
            district: typeof d.district === 'string' ? d.district : '',
            state: typeof d.state === 'string' ? d.state : 'Andhra Pradesh',
            farmSizeAcres: typeof d.farmSizeAcres === 'number' ? d.farmSizeAcres : 0,
            soilType: typeof d.soilType === 'string' ? d.soilType : '',
            irrigationMethod: typeof d.irrigationMethod === 'string' ? d.irrigationMethod : 'Drip',
            mainCropsSummary: typeof d.mainCropsSummary === 'string' ? d.mainCropsSummary : '',
            primarySowingDate: typeof d.primarySowingDate === 'string' ? d.primarySowingDate : '',
            voiceAutoPlay: typeof d.voiceAutoPlay === 'boolean' ? d.voiceAutoPlay : true,
          });
          setLanguageState(prefLang);
          localStorage.setItem(STORAGE_LANG_KEY, prefLang);
        } else {
          void setDoc(doc(db, 'users', uid), {
            uid,
            displayName: (user.displayName || 'Farmer').slice(0, 100),
            email: (user.email || '').slice(0, 200),
            preferredLanguage: language,
            village: (profile.village || 'Vijayawada').slice(0, 100),
            district: (profile.district || 'NTR District').slice(0, 100),
            state: (profile.state || 'Andhra Pradesh').slice(0, 80),
            farmSizeAcres: Number(profile.farmSizeAcres || 2),
            soilType: (profile.soilType || 'Loamy').slice(0, 80),
            irrigationMethod: (profile.irrigationMethod || 'Drip').slice(0, 60),
            mainCropsSummary: (profile.mainCropsSummary || '').slice(0, 200),
            primarySowingDate: (profile.primarySowingDate || '').slice(0, 20),
            voiceAutoPlay: profile.voiceAutoPlay !== false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          }).catch((err) => handleFirestoreError(err, OperationType.WRITE, userPath));
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, userPath)
    );

    const farmsQuery = query(collection(db, 'farms'), where('userId', '==', uid));
    const unsubFarms = onSnapshot(
      farmsQuery,
      (snap) => {
        const list = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            userId: String(data.userId || uid),
            cropName: String(data.cropName || ''),
            variety: data.variety ? String(data.variety) : '',
            areaAcres: typeof data.areaAcres === 'number' ? data.areaAcres : undefined,
            sowingDate: String(data.sowingDate || ''),
            stage: data.stage ? String(data.stage) : '',
            notes: data.notes ? String(data.notes) : '',
          };
        });
        setCrops(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'farms')
    );

    const remindersQuery = query(collection(db, 'reminders'), where('userId', '==', uid));
    const unsubReminders = onSnapshot(
      remindersQuery,
      (snap) => {
        const list = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              userId: String(data.userId || uid),
              title: String(data.title || ''),
              category: data.category || 'other',
              cropName: data.cropName ? String(data.cropName) : '',
              dueDate: String(data.dueDate || ''),
              completed: Boolean(data.completed),
              notes: data.notes ? String(data.notes) : '',
            };
          })
          .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
        setReminders(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'reminders')
    );

    const convsQuery = query(collection(db, 'conversations'), where('userId', '==', uid));
    const unsubConvs = onSnapshot(
      convsQuery,
      (snap) => {
        const list = snap.docs
          .map((d) => {
            const data = d.data();
            const updatedIso =
              data.updatedAt && typeof data.updatedAt.toDate === 'function'
                ? data.updatedAt.toDate().toISOString()
                : new Date().toISOString();
            const createdIso =
              data.createdAt && typeof data.createdAt.toDate === 'function'
                ? data.createdAt.toDate().toISOString()
                : updatedIso;
            return {
              id: d.id,
              userId: String(data.userId || uid),
              title: String(data.title || 'Voice Conversation'),
              language: data.language || 'te',
              lastMessage: String(data.lastMessage || ''),
              messageCount: Number(data.messageCount || 0),
              updatedAt: updatedIso,
              createdAt: createdIso,
            };
          })
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
        setConversations(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'conversations')
    );

    const diagQuery = query(collection(db, 'cropDiagnoses'), where('userId', '==', uid));
    const unsubDiag = onSnapshot(
      diagQuery,
      (snap) => {
        const list = snap.docs
          .map((d) => {
            const data = d.data();
            const createdIso =
              data.createdAt && typeof data.createdAt.toDate === 'function'
                ? data.createdAt.toDate().toISOString()
                : new Date().toISOString();
            return {
              id: d.id,
              cropName: String(data.cropName || ''),
              possibleIssue: String(data.possibleIssue || ''),
              confidenceLevel: String(data.confidenceLevel || ''),
              observedSymptoms: typeof data.symptoms === 'string'
                ? data.symptoms.split('; ').filter(Boolean)
                : [],
              preliminaryGuidance: typeof data.guidance === 'string'
                ? data.guidance.split(' | ').filter(Boolean)
                : [],
              whenToConsultExpert: String(data.whenToConsultExpert || ''),
              language: data.language || 'en',
              analyzedAt: createdIso,
            };
          })
          .sort((a, b) => b.analyzedAt.localeCompare(a.analyzedAt));
        setDiagnoses(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'cropDiagnoses')
    );

    const expensesQuery = query(collection(db, 'farmExpenses'), where('userId', '==', uid));
    const unsubExpenses = onSnapshot(
      expensesQuery,
      (snap) => {
        const list = snap.docs
          .map((d) => {
            const data = d.data();
            const updatedIso =
              data.updatedAt && typeof data.updatedAt.toDate === 'function'
                ? data.updatedAt.toDate().toISOString()
                : new Date().toISOString();
            const createdIso =
              data.createdAt && typeof data.createdAt.toDate === 'function'
                ? data.createdAt.toDate().toISOString()
                : updatedIso;
            return {
              id: d.id,
              userId: String(data.userId || uid),
              cropName: String(data.cropName || ''),
              areaAcres: Number(data.areaAcres || 1),
              seedCost: Number(data.seedCost || 0),
              fertilizerCost: Number(data.fertilizerCost || 0),
              labourCost: Number(data.labourCost || 0),
              irrigationCost: Number(data.irrigationCost || 0),
              otherCost: Number(data.otherCost || 0),
              expectedYieldQtl: Number(data.expectedYieldQtl || 0),
              expectedPricePerQtl: Number(data.expectedPricePerQtl || 0),
              createdAt: createdIso,
              updatedAt: updatedIso,
            };
          })
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
        setExpenses(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'farmExpenses')
    );

    return () => {
      unsubProfile();
      unsubFarms();
      unsubReminders();
      unsubConvs();
      unsubDiag();
      unsubExpenses();
    };
  }, [authReady, user]);

  // Proactively warm up recent thread messages in SW CacheStorage
  useEffect(() => {
    if (!authReady || !user || conversations.length === 0) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;

    let cancelled = false;
    const recentThreads = conversations.slice(0, 10);
    void (async () => {
      for (const conv of recentThreads) {
        if (cancelled) break;
        try {
          const existing = await readCachedMessagesFromSW(conv.id);
          if (existing.length >= conv.messageCount && conv.messageCount > 0) continue;
          const q = query(
            collection(db, 'conversations', conv.id, 'messages'),
            where('userId', '==', user.uid),
            orderBy('createdAt', 'asc')
          );
          const snap = await getDocs(q);
          const msgs = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              role: data.role === 'assistant' ? 'assistant' : 'user',
              text: String(data.text || ''),
              language: data.language || 'te',
              intent: data.intent ? String(data.intent) : undefined,
              createdAt:
                data.createdAt && typeof data.createdAt.toDate === 'function'
                  ? data.createdAt.toDate().toISOString()
                  : new Date().toISOString(),
            };
          });
          if (!cancelled && msgs.length > 0) {
            await syncConversationMessagesToSWCache(conv.id, msgs);
          }
        } catch {
          // Best-effort warmup
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, conversations, user]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  const selectLanguage = useCallback(
    async (lang) => {
      setLanguageState(lang);
      setHasSelectedLanguage(true);
      localStorage.setItem(STORAGE_LANG_KEY, lang);
      setProfile((prev) => ({ ...prev, preferredLanguage: lang }));

      if (user) {
        const path = `users/${user.uid}`;
        try {
          await updateDoc(doc(db, 'users', user.uid), {
            preferredLanguage: lang,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      }
    },
    [user]
  );

  const saveProfile = useCallback(
    async (updates) => {
      const merged = { ...profile, ...updates };
      setProfile(merged);
      if (updates.preferredLanguage) {
        setLanguageState(updates.preferredLanguage);
        localStorage.setItem(STORAGE_LANG_KEY, updates.preferredLanguage);
      }

      if (user) {
        const path = `users/${user.uid}`;
        try {
          await updateDoc(doc(db, 'users', user.uid), {
            displayName: (merged.displayName || 'Farmer').slice(0, 100),
            email: (merged.email || user.email || '').slice(0, 200),
            preferredLanguage: merged.preferredLanguage,
            village: (merged.village || '').slice(0, 100),
            district: (merged.district || '').slice(0, 100),
            state: (merged.state || '').slice(0, 80),
            farmSizeAcres: Math.min(10000, Math.max(0, Number(merged.farmSizeAcres || 0))),
            soilType: (merged.soilType || '').slice(0, 80),
            irrigationMethod: (merged.irrigationMethod || 'Drip').slice(0, 60),
            mainCropsSummary: (merged.mainCropsSummary || '').slice(0, 200),
            primarySowingDate: (merged.primarySowingDate || '').slice(0, 20),
            voiceAutoPlay: merged.voiceAutoPlay !== false,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      }
    },
    [profile, user]
  );

  const addCrop = useCallback(
    async (input) => {
      const id = makeSafeId('crop');
      const userId = user?.uid || 'guest';
      const cleanCrop = {
        id,
        userId,
        cropName: input.cropName.trim().slice(0, 100),
        variety: (input.variety || '').trim().slice(0, 100),
        areaAcres: typeof input.areaAcres === 'number' ? Math.min(10000, Math.max(0, input.areaAcres)) : 1,
        sowingDate: input.sowingDate.trim().slice(0, 20),
        stage: (input.stage || 'Growing').trim().slice(0, 60),
        notes: (input.notes || '').trim().slice(0, 500),
      };

      if (!user) {
        setCrops((prev) => [cleanCrop, ...prev]);
        return;
      }

      const path = `farms/${id}`;
      try {
        await setDoc(doc(db, 'farms', id), {
          id,
          userId,
          cropName: cleanCrop.cropName,
          variety: cleanCrop.variety || '',
          areaAcres: cleanCrop.areaAcres ?? 1,
          sowingDate: cleanCrop.sowingDate,
          stage: cleanCrop.stage || '',
          notes: cleanCrop.notes || '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user]
  );

  const removeCrop = useCallback(
    async (cropId) => {
      if (!user) {
        setCrops((prev) => prev.filter((c) => c.id !== cropId));
        return;
      }
      const path = `farms/${cropId}`;
      try {
        await deleteDoc(doc(db, 'farms', cropId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [user]
  );

  const addReminder = useCallback(
    async (input) => {
      const id = makeSafeId('rem');
      const userId = user?.uid || 'guest';
      const cleanRem = {
        id,
        userId,
        title: input.title.trim().slice(0, 150),
        category: input.category,
        cropName: (input.cropName || '').trim().slice(0, 100),
        dueDate: input.dueDate.trim().slice(0, 30),
        completed: false,
        notes: (input.notes || '').trim().slice(0, 400),
      };

      if (!user) {
        setReminders((prev) => [...prev, cleanRem].sort((a, b) => a.dueDate.localeCompare(b.dueDate)));
        return;
      }

      const path = `reminders/${id}`;
      try {
        await setDoc(doc(db, 'reminders', id), {
          id,
          userId,
          title: cleanRem.title,
          category: cleanRem.category,
          cropName: cleanRem.cropName || '',
          dueDate: cleanRem.dueDate,
          completed: false,
          notes: cleanRem.notes || '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user]
  );

  const toggleReminder = useCallback(
    async (reminder) => {
      if (!user) {
        setReminders((prev) =>
          prev.map((r) => (r.id === reminder.id ? { ...r, completed: !r.completed } : r))
        );
        return;
      }
      const path = `reminders/${reminder.id}`;
      try {
        await updateDoc(doc(db, 'reminders', reminder.id), {
          completed: !reminder.completed,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user]
  );

  const removeReminder = useCallback(
    async (reminderId) => {
      if (!user) {
        setReminders((prev) => prev.filter((r) => r.id !== reminderId));
        return;
      }
      const path = `reminders/${reminderId}`;
      try {
        await deleteDoc(doc(db, 'reminders', reminderId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [user]
  );

  const saveExpense = useCallback(
    async (input) => {
      const id = makeSafeId('exp');
      const userId = user?.uid || 'guest';
      const nowIso = new Date().toISOString();
      const clampCost = (v) => Math.min(50000000, Math.max(0, Number(v) || 0));
      const cleanExp = {
        id,
        userId,
        cropName: String(input.cropName || 'Crop').trim().slice(0, 100),
        areaAcres: Math.min(10000, Math.max(0.1, Number(input.areaAcres) || 1)),
        seedCost: clampCost(input.seedCost),
        fertilizerCost: clampCost(input.fertilizerCost),
        labourCost: clampCost(input.labourCost),
        irrigationCost: clampCost(input.irrigationCost),
        otherCost: clampCost(input.otherCost),
        expectedYieldQtl: clampCost(input.expectedYieldQtl),
        expectedPricePerQtl: clampCost(input.expectedPricePerQtl),
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      if (!user) {
        setExpenses((prev) => [cleanExp, ...prev]);
        return;
      }

      const path = `farmExpenses/${id}`;
      try {
        await setDoc(doc(db, 'farmExpenses', id), {
          id,
          userId,
          cropName: cleanExp.cropName,
          areaAcres: cleanExp.areaAcres,
          seedCost: cleanExp.seedCost,
          fertilizerCost: cleanExp.fertilizerCost,
          labourCost: cleanExp.labourCost,
          irrigationCost: cleanExp.irrigationCost,
          otherCost: cleanExp.otherCost,
          expectedYieldQtl: cleanExp.expectedYieldQtl,
          expectedPricePerQtl: cleanExp.expectedPricePerQtl,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user]
  );

  const removeExpense = useCallback(
    async (expenseId) => {
      if (!user) {
        setExpenses((prev) => prev.filter((e) => e.id !== expenseId));
        return;
      }
      const path = `farmExpenses/${expenseId}`;
      try {
        await deleteDoc(doc(db, 'farmExpenses', expenseId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [user]
  );

  const saveConversationExchange = useCallback(
    async (existingConvId, userMsg, assistantMsg) => {
      const convId = existingConvId || makeSafeId('conv');
      const userId = user?.uid || 'guest';
      const title = userMsg.text.slice(0, 80);
      const lastMessage = assistantMsg.text.slice(0, 480);

      if (!user) {
        const nowIso = new Date().toISOString();
        setGuestMessages((prev) => ({
          ...prev,
          [convId]: [...(prev[convId] || []), userMsg, assistantMsg],
        }));
        setConversations((prev) => {
          const found = prev.find((c) => c.id === convId);
          if (found) {
            return prev
              .map((c) =>
                c.id === convId
                  ? {
                      ...c,
                      lastMessage,
                      messageCount: c.messageCount + 2,
                      updatedAt: nowIso,
                    }
                  : c
              )
              .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
          }
          return [
            {
              id: convId,
              userId,
              title,
              language: userMsg.language,
              lastMessage,
              messageCount: 2,
              createdAt: nowIso,
              updatedAt: nowIso,
            },
            ...prev,
          ];
        });
        return convId;
      }

      const convPath = `conversations/${convId}`;
      try {
        if (!existingConvId) {
          await setDoc(doc(db, 'conversations', convId), {
            id: convId,
            userId,
            title: title || 'Voice Chat',
            language: userMsg.language,
            lastMessage,
            messageCount: 2,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          const existingThread = conversations.find((c) => c.id === convId);
          await updateDoc(doc(db, 'conversations', convId), {
            title: (existingThread?.title || title || 'Voice Chat').slice(0, 150),
            language: userMsg.language,
            lastMessage,
            messageCount: (existingThread?.messageCount || 0) + 2,
            updatedAt: serverTimestamp(),
          });
        }

        const uMsgId = makeSafeId('msg');
        const aMsgId = makeSafeId('msg');
        await setDoc(doc(db, 'conversations', convId, 'messages', uMsgId), {
          id: uMsgId,
          userId,
          conversationId: convId,
          role: 'user',
          text: userMsg.text.slice(0, 4000),
          language: userMsg.language,
          intent: (userMsg.intent || 'general').slice(0, 60),
          createdAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'conversations', convId, 'messages', aMsgId), {
          id: aMsgId,
          userId,
          conversationId: convId,
          role: 'assistant',
          text: assistantMsg.text.slice(0, 4000),
          language: assistantMsg.language,
          intent: (assistantMsg.intent || 'general').slice(0, 60),
          createdAt: serverTimestamp(),
        });

        const existingCached = await readCachedMessagesFromSW(convId);
        await syncConversationMessagesToSWCache(convId, [
          ...existingCached,
          userMsg,
          assistantMsg,
        ]);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, convPath);
      }

      return convId;
    },
    [conversations, user]
  );

  const loadConversationMessages = useCallback(
    async (convId) => {
      if (convId === DEMO_TELUGU_CONVERSATION.conv.id) {
        return DEMO_TELUGU_CONVERSATION.messages;
      }

      if (!user) {
        const localMsgs = guestMessages[convId];
        if (localMsgs && localMsgs.length > 0) return localMsgs;
        return readCachedMessagesFromSW(convId);
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        const cached = await readCachedMessagesFromSW(convId);
        if (cached.length > 0) return cached;
      }

      const path = `conversations/${convId}/messages`;
      try {
        const q = query(
          collection(db, 'conversations', convId, 'messages'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'asc')
        );
        const snap = await getDocs(q);
        const msgs = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            role: data.role === 'assistant' ? 'assistant' : 'user',
            text: String(data.text || ''),
            language: data.language || 'te',
            intent: data.intent ? String(data.intent) : undefined,
            createdAt:
              data.createdAt && typeof data.createdAt.toDate === 'function'
                ? data.createdAt.toDate().toISOString()
                : new Date().toISOString(),
          };
        });
        if (msgs.length > 0) {
          void syncConversationMessagesToSWCache(convId, msgs);
          return msgs;
        }
        return await readCachedMessagesFromSW(convId);
      } catch (err) {
        const cached = await readCachedMessagesFromSW(convId);
        if (cached.length > 0) return cached;
        handleFirestoreError(err, OperationType.LIST, path);
      }
    },
    [guestMessages, user]
  );

  const deleteConversation = useCallback(
    async (convId) => {
      if (!user) {
        setConversations((prev) => prev.filter((c) => c.id !== convId));
        setGuestMessages((prev) => {
          const next = { ...prev };
          delete next[convId];
          return next;
        });
        return;
      }

      const path = `conversations/${convId}`;
      try {
        const msgSnap = await getDocs(
          query(collection(db, 'conversations', convId, 'messages'), where('userId', '==', user.uid))
        );
        const batch = writeBatch(db);
        msgSnap.docs.forEach((m) => batch.delete(m.ref));
        batch.delete(doc(db, 'conversations', convId));
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [user]
  );

  const clearAllConversations = useCallback(async () => {
    void clearOfflineSWCache();
    if (!user) {
      setConversations([]);
      setGuestMessages({});
      return;
    }
    for (const c of conversations) {
      await deleteConversation(c.id);
    }
  }, [conversations, deleteConversation, user]);

  const saveDiagnosis = useCallback(
    async (result) => {
      const id = makeSafeId('diag');
      const localRecord = {
        id,
        ...result,
        analyzedAt: result.analyzedAt || new Date().toISOString(),
      };
      if (!user) {
        setDiagnoses((prev) => [localRecord, ...prev].slice(0, 25));
        return;
      }

      const path = `cropDiagnoses/${id}`;
      try {
        await setDoc(doc(db, 'cropDiagnoses', id), {
          id,
          userId: user.uid,
          cropName: result.cropName.slice(0, 100),
          possibleIssue: result.possibleIssue.slice(0, 200),
          confidenceLevel: result.confidenceLevel.slice(0, 60),
          symptoms: (result.observedSymptoms || []).join('; ').slice(0, 1000),
          guidance: (result.preliminaryGuidance || []).join(' | ').slice(0, 2000),
          whenToConsultExpert: result.whenToConsultExpert.slice(0, 600),
          language: result.language,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user]
  );

  const clearLocalData = useCallback(() => {
    localStorage.removeItem(STORAGE_CROPS_KEY);
    localStorage.removeItem(STORAGE_REMINDERS_KEY);
    localStorage.removeItem(STORAGE_CONVS_KEY);
    localStorage.removeItem(STORAGE_MSGS_KEY);
    localStorage.removeItem(STORAGE_PROFILE_KEY);
    localStorage.removeItem(STORAGE_DIAG_KEY);
    localStorage.removeItem(STORAGE_EXPENSES_KEY);
    void clearOfflineSWCache();
    if (!user) {
      setCrops([]);
      setReminders([]);
      setConversations([]);
      setGuestMessages({});
      setDiagnoses([]);
      setExpenses([]);
    }
  }, [user]);

  const activateDemoMode = useCallback(() => {
    setIsDemoMode(true);
  }, []);

  const exitDemoMode = useCallback(() => {
    setIsDemoMode(false);
  }, []);

  const activeProfile = isDemoMode ? { ...DEMO_FARM_PROFILE, preferredLanguage: language } : profile;
  const activeCrops = isDemoMode ? [...DEMO_CROPS, ...crops] : crops;
  const activeReminders = isDemoMode ? [...DEMO_REMINDERS, ...reminders] : reminders;
  const activeConversations = isDemoMode
    ? [DEMO_TELUGU_CONVERSATION.conv, ...conversations]
    : conversations;
  const activeExpenses = isDemoMode ? [DEMO_EXPENSE_PRESET, ...expenses] : expenses;

  return {
    user,
    authReady,
    authError,
    isDemoMode,
    activateDemoMode,
    exitDemoMode,
    language,
    hasSelectedLanguage,
    profile: activeProfile,
    rawProfile: profile,
    crops: activeCrops,
    reminders: activeReminders,
    conversations: activeConversations,
    diagnoses,
    expenses: activeExpenses,
    signInWithGoogle,
    logout,
    selectLanguage,
    saveProfile,
    addCrop,
    removeCrop,
    addReminder,
    toggleReminder,
    removeReminder,
    saveExpense,
    removeExpense,
    saveConversationExchange,
    loadConversationMessages,
    deleteConversation,
    clearAllConversations,
    saveDiagnosis,
    clearLocalData,
  };
}
