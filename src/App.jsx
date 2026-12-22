import React, { useEffect, useMemo, useRef, useState } from 'react';
import Header from './components/Header';
import StepBar from './components/StepBar';
import Toast from './components/Toast';
import HostSetupScreen from './screens/HostSetupScreen';
import InviteScreen from './screens/InviteScreen';
import FriendViewScreen from './screens/FriendViewScreen';
import HostDashboardScreen from './screens/HostDashboardScreen';
import DineOutScreen from './screens/DineOutScreen';
import ConfirmScreen from './screens/ConfirmScreen';
import {
  calculateBudgetBreakdown,
  calculateHostBill,
} from './config/pricing';
import {
  searchRestaurants,
  getMenu,
  placeOrder,
  bookTable,
} from './services/swiggy';
import { generateCombos } from './utils/combos';
import {
  generateShareCode,
  SAMPLE_FRIEND_NAMES,
} from './utils/format';

const STORAGE_KEY = 'treatmode_state_v1';

const DEFAULT_CONFIG = {
  hostName: 'Arjun',
  occasion: 'Placement',
  customOccasion: '',
  budget: 1500,
  friendsCount: 4,
  includeHost: true,
  preference: 'both',
  mode: 'delivery',
  selectedRestaurantId: 'rest-biryani-adda',
};

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function App() {
  const saved = useMemo(() => loadSavedState(), []);

  const [config, setConfig] = useState(saved?.config || DEFAULT_CONFIG);
  const [screen, setScreen] = useState(saved?.screen || 'setup');
  const [shareCode, setShareCode] = useState(saved?.shareCode || generateShareCode);
  const [participants, setParticipants] = useState(saved?.participants || []);
  const [activeParticipantId, setActiveParticipantId] = useState(
    saved?.activeParticipantId || null
  );
  const [hostBonusItems, setHostBonusItems] = useState(saved?.hostBonusItems || []);
  const [dineOutBooking, setDineOutBooking] = useState(saved?.dineOutBooking || null);
  const [orderResult, setOrderResult] = useState(saved?.orderResult || null);

  const [deliveryRestaurants, setDeliveryRestaurants] = useState([]);
  const [dineOutVenues, setDineOutVenues] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [cheapestItemPrice, setCheapestItemPrice] = useState(0);
  const [toast, setToast] = useState(null);

  const toastTimerRef = useRef(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  };

  // Persist browser state locally
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          config,
          screen,
          shareCode,
          participants,
          activeParticipantId,
          hostBonusItems,
          dineOutBooking,
          orderResult,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    config,
    screen,
    shareCode,
    participants,
    activeParticipantId,
    hostBonusItems,
    dineOutBooking,
    orderResult,
  ]);

  const headcount = Math.max(
    1,
    config.friendsCount + (config.includeHost ? 1 : 0)
  );

  const breakdown = useMemo(
    () => calculateBudgetBreakdown(config.budget, headcount, config.mode),
    [config.budget, headcount, config.mode]
  );

  // Load delivery restaurants from simulated Swiggy service
  useEffect(() => {
    let active = true;
    searchRestaurants({
      mode: 'delivery',
      preference: config.preference,
      budget: config.budget,
      headcount,
    }).then((res) => {
      if (!active) return;
      setDeliveryRestaurants(res.restaurants);
      if (
        res.restaurants.length > 0 &&
        !res.restaurants.some((r) => r.id === config.selectedRestaurantId)
      ) {
        setConfig((prev) => ({
          ...prev,
          selectedRestaurantId: res.restaurants[0].id,
        }));
      }
    });
    return () => {
      active = false;
    };
  }, [config.preference, config.budget, headcount]);

  // Load dine-out restaurants from simulated Swiggy service
  useEffect(() => {
    let active = true;
    searchRestaurants({
      mode: 'dineout',
      preference: config.preference,
      budget: config.budget,
      headcount,
    }).then((res) => {
      if (!active) return;
      setDineOutVenues(res.restaurants);
    });
    return () => {
      active = false;
    };
  }, [config.preference, config.budget, headcount]);

  // Load menu whenever selected restaurant or preference changes
  useEffect(() => {
    let active = true;
    getMenu(config.selectedRestaurantId, { preference: config.preference }).then(
      (res) => {
        if (!active) return;
        setMenuItems(res.items);
        setCheapestItemPrice(res.cheapestItem);
      }
    );
    return () => {
      active = false;
    };
  }, [config.selectedRestaurantId, config.preference]);

  const selectedRestaurant = useMemo(
    () =>
      deliveryRestaurants.find((r) => r.id === config.selectedRestaurantId) ||
      deliveryRestaurants[0] ||
      null,
    [deliveryRestaurants, config.selectedRestaurantId]
  );

  const bill = useMemo(
    () =>
      calculateHostBill({
        participants,
        hostBonusItems,
        budget: config.budget,
        headcount,
        mode: config.mode,
      }),
    [participants, hostBonusItems, config.budget, headcount, config.mode]
  );

  const handleConfigChange = (patch) => {
    setConfig((prev) => {
      const next = { ...prev, ...patch };
      // If restaurant changed, clear picked items that belong to the old restaurant
      if (patch.selectedRestaurantId && patch.selectedRestaurantId !== prev.selectedRestaurantId) {
        setParticipants((list) => list.map((p) => ({ ...p, items: [], extraPaid: false })));
        setHostBonusItems([]);
        setOrderResult(null);
      }
      // If switched to pure veg, drop non-veg items from carts cleanly
      if (patch.preference === 'veg' && prev.preference !== 'veg') {
        setParticipants((list) =>
          list.map((p) => ({
            ...p,
            items: (p.items || []).filter((i) => i.isVeg),
          }))
        );
      }
      if (patch.mode && patch.mode !== prev.mode) {
        setOrderResult(null);
      }
      return next;
    });
  };

  const handleCopy = async (text, msg = 'Copied!') => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const el = document.createElement('textarea');
        el.value = text;
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      showToast(msg);
    } catch {
      showToast('Copy failed — please select & copy manually', 'error');
    }
  };

  const handleJoinAsFriend = (name, mood = 'spicy') => {
    const newId = `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newFriend = {
      id: newId,
      name,
      mood,
      items: [],
      allowSplitExtra: false,
      extraPaid: false,
    };
    setParticipants((prev) => [...prev, newFriend]);
    setActiveParticipantId(newId);
    setOrderResult(null);

    if (config.mode === 'dineout') {
      showToast(`${name} joined the Dine Out list!`);
      setScreen('dineout');
    } else {
      showToast(`Joined as ${name}! Pick under ${`₹${breakdown.perHeadLimit}`}`);
      setScreen('friend');
    }
  };

  const handleQuickAddFriend = () => {
    const existingNames = new Set(participants.map((p) => p.name.toLowerCase()));
    const nextSample = SAMPLE_FRIEND_NAMES.find(
      (f) => !existingNames.has(f.name.toLowerCase())
    );
    const name = nextSample ? nextSample.name : `Friend ${participants.length + 1}`;
    const mood = nextSample ? nextSample.mood : 'spicy';
    handleJoinAsFriend(name, mood);
  };

  const handleUpdateItems = (participantId, nextItems) => {
    setParticipants((prev) =>
      prev.map((p) => {
        if (p.id !== participantId) return p;
        const newTotal = nextItems.reduce((s, i) => s + i.price * (i.qty || 1), 0);
        const stillHasExtra = newTotal > breakdown.perHeadLimit;
        return {
          ...p,
          items: nextItems,
          // Reset paid flag only if subtotal increased or dropped below limit
          extraPaid: stillHasExtra ? p.extraPaid : false,
        };
      })
    );
    setOrderResult(null);
  };

  const handleToggleSplitExtra = (participantId, enabled) => {
    setParticipants((prev) =>
      prev.map((p) => {
        if (p.id !== participantId) return p;
        if (!enabled) {
          // If turning off Split Extra, trim items back within limit so invariant always holds
          let running = 0;
          const safeItems = [];
          for (const item of p.items || []) {
            const qty = item.qty || 1;
            let keptQty = 0;
            for (let k = 0; k < qty; k += 1) {
              if (running + item.price <= breakdown.perHeadLimit) {
                running += item.price;
                keptQty += 1;
              }
            }
            if (keptQty > 0) safeItems.push({ ...item, qty: keptQty });
          }
          return { ...p, allowSplitExtra: false, items: safeItems, extraPaid: false };
        }
        return { ...p, allowSplitExtra: true };
      })
    );
    showToast(
      enabled
        ? 'Split Extra ON — extra + 5% GST billed to you!'
        : 'Split Extra OFF — trimmed back inside limit'
    );
  };

  const handlePayExtra = (participantId, appName) => {
    setParticipants((prev) =>
      prev.map((p) => (p.id === participantId ? { ...p, extraPaid: true } : p))
    );
    showToast(`Extra paid via mock ${appName.toUpperCase()}!`);
  };

  const handleSetMood = (participantId, mood) => {
    setParticipants((prev) =>
      prev.map((p) => (p.id === participantId ? { ...p, mood } : p))
    );
  };

  const handleRemoveFriend = (participantId) => {
    setParticipants((prev) => {
      const next = prev.filter((p) => p.id !== participantId);
      if (activeParticipantId === participantId) {
        setActiveParticipantId(next[0]?.id || null);
      }
      return next;
    });
    setOrderResult(null);
  };

  const handleAddSampleFriends = () => {
    if (!menuItems.length) {
      showToast('Menu still loading...', 'error');
      return;
    }

    const combos = generateCombos(menuItems, breakdown.perHeadLimit);
    const existingNames = new Set(participants.map((p) => p.name.toLowerCase()));
    const availableSlots = Math.max(0, headcount - participants.length);

    // Add up to availableSlots (leaving 1 slot unpicked if headcount >= 3 and currently empty for realistic demo!)
    const targetToAdd =
      participants.length === 0 && headcount >= 3
        ? headcount - 1
        : Math.max(1, availableSlots);

    const added = [];
    for (const candidate of SAMPLE_FRIEND_NAMES) {
      if (added.length >= targetToAdd) break;
      if (existingNames.has(candidate.name.toLowerCase())) continue;

      const idx = added.length;
      // Last person in initial demo can be "waiting to pick" to show edge-case handling cleanly
      const leaveWaiting = participants.length === 0 && headcount >= 3 && idx === targetToAdd - 1;
      const chosenCombo = combos.length > 0 ? combos[idx % combos.length] : null;

      added.push({
        id: `sample-${Date.now()}-${idx}`,
        name: candidate.name,
        mood: candidate.mood,
        items:
          !leaveWaiting && chosenCombo
            ? chosenCombo.items.map((item) => ({ ...item, qty: 1 }))
            : [],
        allowSplitExtra: false,
        extraPaid: false,
      });
    }

    if (added.length === 0) {
      showToast('All demo friends are already added!');
      return;
    }

    setParticipants((prev) => [...prev, ...added]);
    if (!activeParticipantId) setActiveParticipantId(added[0].id);
    setOrderResult(null);
    showToast(`Added ${added.length} sample friends for demo!`);
  };

  const handleAddSurpriseAddon = (item) => {
    if (item.price > bill.remainingFoodRoom) {
      showToast('Not enough remaining room under budget', 'error');
      return;
    }
    setHostBonusItems((prev) => [...prev, { ...item, qty: 1 }]);
    setOrderResult(null);
    showToast(`Surprise ${item.name} added inside budget!`);
  };

  const handleRemoveBonusItem = (idx) => {
    setHostBonusItems((prev) => prev.filter((_, i) => i !== idx));
    setOrderResult(null);
  };

  const handleBookTable = async ({ venue, slot, guests, note }) => {
    const res = await bookTable({
      restaurantId: venue.id,
      restaurantName: venue.name,
      slot,
      guests,
      note,
    });
    setDineOutBooking({
      ...res,
      restaurantId: venue.id,
      estimatedTotal: venue.estimatedTotal,
    });
    showToast(`Table reserved at ${venue.name} for ${slot}!`);
    setScreen('confirm');
  };

  const handlePlaceOrder = async () => {
    if (config.mode === 'dineout') {
      if (!dineOutBooking) {
        showToast('Please book a table first', 'error');
        return;
      }
      setOrderResult({
        orderId: dineOutBooking.bookingId,
        placedAt: dineOutBooking.bookedAt,
        mode: 'dineout',
      });
      setScreen('success');
      showToast('Dine Out treat confirmed!');
      return;
    }

    if (!bill.hasOrder) {
      showToast('Add at least one item before confirming', 'error');
      return;
    }

    const res = await placeOrder({
      restaurantId: selectedRestaurant?.id,
      restaurantName: selectedRestaurant?.name,
      budget: config.budget,
      hostTotal: bill.hostTotal,
      participants: bill.participantLedger,
      hostBonusItems,
    });
    setOrderResult(res);
    setScreen('success');
    showToast(`Order ${res.orderId} confirmed!`);
  };

  const handleReset = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setConfig(DEFAULT_CONFIG);
    setShareCode(generateShareCode());
    setParticipants([]);
    setActiveParticipantId(null);
    setHostBonusItems([]);
    setDineOutBooking(null);
    setOrderResult(null);
    setScreen('setup');
    showToast('Demo reset!');
  };

  const handleNavigate = (target) => {
    if (target === 'friend' && participants.length === 0) {
      handleQuickAddFriend();
      return;
    }
    setScreen(target);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50/70 via-white to-orange-50/40">
      <Header
        onReset={handleReset}
        onLogoClick={() => setScreen('setup')}
      />

      <StepBar
        screen={screen}
        mode={config.mode}
        pickedCount={bill.pickedCount}
        orderConfirmed={Boolean(orderResult)}
        onNavigate={handleNavigate}
      />

      <main className="mx-auto max-w-lg px-4 pt-4">
        {screen === 'setup' && (
          <HostSetupScreen
            config={config}
            breakdown={breakdown}
            restaurants={deliveryRestaurants}
            cheapestItemPrice={cheapestItemPrice}
            onChange={handleConfigChange}
            onContinue={() => setScreen('invite')}
          />
        )}

        {screen === 'invite' && (
          <InviteScreen
            config={config}
            breakdown={breakdown}
            shareCode={shareCode}
            selectedRestaurant={selectedRestaurant}
            participants={participants}
            onJoinAsFriend={handleJoinAsFriend}
            onGoToHost={() => setScreen('host')}
            onGoToDineOut={() => setScreen('dineout')}
            onCopy={handleCopy}
          />
        )}

        {screen === 'friend' && (
          <FriendViewScreen
            config={config}
            restaurant={selectedRestaurant}
            menuItems={menuItems}
            perHeadLimit={breakdown.perHeadLimit}
            participants={participants}
            activeParticipantId={activeParticipantId}
            onSelectParticipant={setActiveParticipantId}
            onQuickAddFriend={handleQuickAddFriend}
            onUpdateItems={handleUpdateItems}
            onToggleSplitExtra={handleToggleSplitExtra}
            onPayExtra={handlePayExtra}
            onSetMood={handleSetMood}
            onGoToHost={() => setScreen('host')}
            onGoToSetup={() => setScreen('setup')}
          />
        )}

        {screen === 'host' && (
          <HostDashboardScreen
            bill={bill}
            menuItems={menuItems}
            onAddSampleFriends={handleAddSampleFriends}
            onEditFriend={(id) => {
              setActiveParticipantId(id);
              setScreen('friend');
            }}
            onRemoveFriend={handleRemoveFriend}
            onNudge={(name) => showToast(`Mock nudge sent to ${name}!`)}
            onAddSurpriseAddon={handleAddSurpriseAddon}
            onRemoveBonusItem={handleRemoveBonusItem}
            onProceedToConfirm={() => setScreen('confirm')}
            onAddFriend={handleQuickAddFriend}
          />
        )}

        {screen === 'dineout' && (
          <DineOutScreen
            venues={dineOutVenues}
            budget={config.budget}
            headcount={headcount}
            selectedBooking={dineOutBooking}
            onBookTable={handleBookTable}
            onGoToConfirm={() => setScreen('confirm')}
          />
        )}

        {(screen === 'confirm' || screen === 'success') && (
          <ConfirmScreen
            config={config}
            bill={bill}
            restaurant={selectedRestaurant}
            dineOutBooking={dineOutBooking}
            orderResult={orderResult}
            isSuccess={screen === 'success' && Boolean(orderResult)}
            onPlaceOrder={handlePlaceOrder}
            onBackToEdit={() =>
              setScreen(config.mode === 'dineout' ? 'dineout' : 'host')
            }
            onReset={handleReset}
            onCopyCaption={(caption) => handleCopy(caption, 'Treat Card caption copied!')}
            onToast={(msg) => showToast(msg)}
          />
        )}

        <footer className="pb-8 pt-2 text-center text-[11px] text-slate-400">
          TreatMode concept prototype • Simulated data • Not affiliated with Swiggy
        </footer>
      </main>

      <Toast toast={toast} />
    </div>
  );
}
