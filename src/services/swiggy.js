/**
 * Simulated Swiggy data layer.
 * All restaurant, menu, order, and table booking calls live here so real
 * Swiggy MCP tools can replace these implementations later without touching UI code.
 */

const SIMULATED_DELAY_MS = 140;

const delay = (ms = SIMULATED_DELAY_MS) => new Promise((resolve) => setTimeout(resolve, ms));

const DELIVERY_RESTAURANTS = [
  {
    id: 'rest-biryani-adda',
    name: 'Spice Route Kitchen',
    cuisine: 'Biryani, North Indian, Kebabs',
    area: 'Koramangala 4th Block',
    rating: 4.5,
    deliveryTime: '28–33 mins',
    distance: '1.8 km',
    vegOnly: false,
    tag: 'Campus Favourite',
    avgForTwo: 420,
    emoji: '🍲',
  },
  {
    id: 'rest-slice-club',
    name: 'Crust & Slice Co.',
    cuisine: 'Pizzas, Garlic Bread, Shakes',
    area: 'Indiranagar',
    rating: 4.4,
    deliveryTime: '25–30 mins',
    distance: '2.4 km',
    vegOnly: true,
    tag: 'Pure Veg',
    avgForTwo: 380,
    emoji: '🍕',
  },
  {
    id: 'rest-burger-yard',
    name: 'Grillyard Smash',
    cuisine: 'Burgers, Wraps, Loaded Fries',
    area: 'HSR Layout',
    rating: 4.3,
    deliveryTime: '22–28 mins',
    distance: '1.5 km',
    vegOnly: false,
    tag: 'Fastest Delivery',
    avgForTwo: 360,
    emoji: '🍔',
  },
];

const DINEOUT_RESTAURANTS = [
  {
    id: 'dine-chai-loft',
    name: 'The Courtyard Bistro',
    cuisine: 'Pizzas, Pasta, Mocktails',
    area: 'Koramangala 5th Block',
    rating: 4.6,
    distance: '1.2 km',
    avgPerPerson: 260,
    vegOnly: false,
    perk: '15% Student ID discount',
    vibe: 'Rooftop fairy lights · Birthday friendly',
    slots: ['1:00 PM', '1:30 PM', '7:00 PM', '7:30 PM', '8:30 PM'],
    emoji: '✨',
  },
  {
    id: 'dine-masala-cantina',
    name: 'Masala Chowk Cantina',
    cuisine: 'North Indian, Tandoor, Thalis',
    area: 'BTM 2nd Stage',
    rating: 4.4,
    distance: '2.0 km',
    avgPerPerson: 210,
    vegOnly: true,
    perk: 'Free dessert on 4+ guests',
    vibe: 'Lively booths · Great for group treats',
    slots: ['12:30 PM', '1:15 PM', '7:15 PM', '8:00 PM', '9:00 PM'],
    emoji: '🥘',
  },
  {
    id: 'dine-noodle-station',
    name: 'Wok & Lantern House',
    cuisine: 'Indo-Chinese, Momos, Bubble Tea',
    area: 'HSR Sector 2',
    rating: 4.5,
    distance: '1.7 km',
    avgPerPerson: 310,
    vegOnly: false,
    perk: 'Complimentary pitcher of iced tea',
    vibe: 'Neon booth seating · Cake cutting allowed',
    slots: ['1:00 PM', '6:30 PM', '7:30 PM', '8:15 PM', '9:00 PM'],
    emoji: '🍜',
  },
];

const MENUS = {
  'rest-biryani-adda': [
    // Mains
    { id: 'ba-1', name: 'Veg Dum Biryani (Mini)', category: 'Mains', price: 149, isVeg: true, bestseller: true, description: 'Fragrant basmati rice cooked with spiced paneer & mint.' },
    { id: 'ba-2', name: 'Paneer Tikka Roll', category: 'Mains', price: 129, isVeg: true, bestseller: false, description: 'Char-grilled paneer wrapped in flaky laccha paratha.' },
    { id: 'ba-3', name: 'Dal Makhani Rice Bowl', category: 'Mains', price: 139, isVeg: true, bestseller: false, description: 'Slow-cooked creamy dal served with jeera rice.' },
    { id: 'ba-4', name: 'Hyderabadi Chicken Biryani', category: 'Mains', price: 189, isVeg: false, bestseller: true, description: 'Signature saffron biryani with tender marinated chicken.' },
    { id: 'ba-5', name: 'Chicken Kathi Roll', category: 'Mains', price: 149, isVeg: false, bestseller: false, description: 'Smoky chicken tikka, green chutney & pickled onions.' },
    { id: 'ba-6', name: 'Butter Chicken Kulcha Box', category: 'Mains', price: 219, isVeg: false, bestseller: true, description: 'Rich tomato makhani gravy with 2 stuffed kulchas.' },
    { id: 'ba-7', name: 'Shahi Paneer Feast Box', category: 'Mains', price: 229, isVeg: true, bestseller: false, description: 'Paneer butter masala, 2 butter naan, jeera rice & pickle.' },
    // Sides & Snacks
    { id: 'ba-8', name: 'Crispy Masala Fries', category: 'Sides', price: 79, isVeg: true, bestseller: false, description: 'Golden fries tossed in chatpata peri-peri masala.' },
    { id: 'ba-9', name: 'Veg Hara Bhara Kebabs (4 pc)', category: 'Sides', price: 99, isVeg: true, bestseller: false, description: 'Spinach & green pea patties with mint dip.' },
    { id: 'ba-10', name: 'Chicken 65 Bites', category: 'Sides', price: 139, isVeg: false, bestseller: true, description: 'Crisp curry-leaf spiced chicken bites.' },
    { id: 'ba-11', name: 'Burhani Raita', category: 'Sides', price: 49, isVeg: true, bestseller: false, description: 'Chilled garlic-roasted curd raita.' },
    // Drinks
    { id: 'ba-12', name: 'Masala Chaas', category: 'Drinks', price: 45, isVeg: true, bestseller: false, description: 'Chilled spiced buttermilk with fresh coriander.' },
    { id: 'ba-13', name: 'Fresh Lime Soda', category: 'Drinks', price: 59, isVeg: true, bestseller: false, description: 'Sweet & salted fizz cooler.' },
    { id: 'ba-14', name: 'Mango Lassi', category: 'Drinks', price: 85, isVeg: true, bestseller: true, description: 'Thick creamy Alphonso mango yoghurt drink.' },
    // Desserts
    { id: 'ba-15', name: 'Gulab Jamun (2 pc)', category: 'Desserts', price: 65, isVeg: true, bestseller: true, description: 'Warm cardamom syrup-soaked khoya dumplings.' },
    { id: 'ba-16', name: 'Rasmalai Cup', category: 'Desserts', price: 89, isVeg: true, bestseller: false, description: 'Chilled saffron-pistachio milk dessert.' },
  ],

  'rest-slice-club': [
    // Mains
    { id: 'sc-1', name: 'Classic Margherita (7")', category: 'Mains', price: 139, isVeg: true, bestseller: true, description: 'Hand-stretched crust, San Marzano sauce & mozzarella.' },
    { id: 'sc-2', name: 'Farmhouse Crunch Pizza (7")', category: 'Mains', price: 179, isVeg: true, bestseller: true, description: 'Peppers, sweet corn, olives, jalapenos & extra cheese.' },
    { id: 'sc-3', name: 'Tandoori Paneer Pizza (7")', category: 'Mains', price: 219, isVeg: true, bestseller: true, description: 'Smoky paneer tikka, red paprika & mint mayo drizzle.' },
    { id: 'sc-4', name: 'Creamy Arrabbiata Pasta', category: 'Mains', price: 169, isVeg: true, bestseller: false, description: 'Penne in spiced tomato-cream sauce with herbs.' },
    { id: 'sc-5', name: 'Loaded Cheese Burst (7")', category: 'Mains', price: 249, isVeg: true, bestseller: false, description: 'Double molten cheese core with oregano & chilli flakes.' },
    // Sides
    { id: 'sc-6', name: 'Cheesy Garlic Bread (4 pc)', category: 'Sides', price: 99, isVeg: true, bestseller: true, description: 'Toasted baguette slices smothered in garlic butter & cheese.' },
    { id: 'sc-7', name: 'Peri-Peri Wedges', category: 'Sides', price: 89, isVeg: true, bestseller: false, description: 'Crisp potato wedges with cheesy dip.' },
    { id: 'sc-8', name: 'Classic Garlic Dip', category: 'Sides', price: 39, isVeg: true, bestseller: false, description: 'Smooth roasted garlic dipping cup.' },
    // Drinks
    { id: 'sc-9', name: 'Mint Mojito Cooler', category: 'Drinks', price: 69, isVeg: true, bestseller: false, description: 'Sparkling lemon-mint refresher.' },
    { id: 'sc-10', name: 'Iced Peach Tea', category: 'Drinks', price: 59, isVeg: true, bestseller: false, description: 'Chilled brewed tea with peach notes.' },
    { id: 'sc-11', name: 'Cold Coffee Shake', category: 'Drinks', price: 99, isVeg: true, bestseller: true, description: 'Thick cafe-style blended cold coffee.' },
    // Desserts
    { id: 'sc-12', name: 'Choco Lava Cake', category: 'Desserts', price: 89, isVeg: true, bestseller: true, description: 'Warm chocolate cake with gooey molten fudge center.' },
    { id: 'sc-13', name: 'Cinnamon Churro Bites', category: 'Desserts', price: 79, isVeg: true, bestseller: false, description: 'Crispy sugar-dusted bites with chocolate dip.' },
  ],

  'rest-burger-yard': [
    // Mains
    { id: 'by-1', name: 'Crispy Aloo Tikki Burger', category: 'Mains', price: 99, isVeg: true, bestseller: false, description: 'Spiced potato patty, crisp lettuce & tangy burger sauce.' },
    { id: 'by-2', name: 'Peri-Peri Paneer Burger', category: 'Mains', price: 159, isVeg: true, bestseller: true, description: 'Crispy cottage cheese slab with smoky peri-peri mayo.' },
    { id: 'by-3', name: 'Classic Smash Chicken Burger', category: 'Mains', price: 169, isVeg: false, bestseller: true, description: 'Juicy seared chicken patty, cheddar & pickles.' },
    { id: 'by-4', name: 'Double Crunch Chicken Wrap', category: 'Mains', price: 149, isVeg: false, bestseller: false, description: 'Crispy chicken strips, slaw & chipotle sauce.' },
    { id: 'by-5', name: 'BBQ Loaded Boss Burger (Non-Veg)', category: 'Mains', price: 229, isVeg: false, bestseller: true, description: 'Double patty stack, caramelised onions & smoky BBQ.' },
    { id: 'by-6', name: 'Truffle Mushroom Melt (Veg)', category: 'Mains', price: 199, isVeg: true, bestseller: false, description: 'Sautéed garlic mushrooms & melted Swiss cheese.' },
    // Sides
    { id: 'by-7', name: 'Salted Crinkle Fries', category: 'Sides', price: 69, isVeg: true, bestseller: false, description: 'Classic golden crinkle fries.' },
    { id: 'by-8', name: 'Cheesy Jalapeno Fries', category: 'Sides', price: 109, isVeg: true, bestseller: true, description: 'Drizzled with warm cheese sauce & jalapenos.' },
    { id: 'by-9', name: 'Spicy Wings (4 pc)', category: 'Sides', price: 139, isVeg: false, bestseller: true, description: 'Glazed fiery wings with ranch dip.' },
    // Drinks
    { id: 'by-10', name: 'Cola Fizz (300 ml)', category: 'Drinks', price: 49, isVeg: true, bestseller: false, description: 'Chilled classic soda.' },
    { id: 'by-11', name: 'Lemon Iced Tea', category: 'Drinks', price: 59, isVeg: true, bestseller: false, description: 'Zesty iced tea cooler.' },
    { id: 'by-12', name: 'Oreo Thick Shake', category: 'Drinks', price: 109, isVeg: true, bestseller: true, description: 'Crushed cookies blended with vanilla ice cream.' },
    // Desserts
    { id: 'by-13', name: 'Brownie Fudge Sundae', category: 'Desserts', price: 89, isVeg: true, bestseller: true, description: 'Warm walnut brownie topped with chocolate sauce.' },
    { id: 'by-14', name: 'Mini Donut Duo', category: 'Desserts', price: 69, isVeg: true, bestseller: false, description: 'Two soft chocolate-glazed ring donuts.' },
  ],
};

/**
 * Search restaurants (delivery or dineout).
 * Mirrors a future Swiggy MCP tool signature.
 */
export async function searchRestaurants({
  mode = 'delivery',
  preference = 'both',
  budget = 1500,
  headcount = 4,
} = {}) {
  await delay(80);

  if (mode === 'dineout') {
    const safeHeadcount = Math.max(1, Number(headcount) || 1);
    const results = DINEOUT_RESTAURANTS.filter((rest) => {
      if (preference === 'veg' && !rest.vegOnly) return true; // Veg options available everywhere in mock
      return true;
    }).map((rest) => {
      const estimatedFood = rest.avgPerPerson * safeHeadcount;
      const estimatedGst = Math.ceil(estimatedFood * 0.05);
      const estimatedTotal = estimatedFood + estimatedGst;
      const fitsBudget = estimatedTotal <= budget;
      return {
        ...rest,
        estimatedFood,
        estimatedGst,
        estimatedTotal,
        fitsBudget,
        surplusOrShortfall: budget - estimatedTotal,
      };
    });

    // Prioritize venues that fit the budget, keeping top 3 sorted smoothly
    results.sort((a, b) => {
      if (a.fitsBudget !== b.fitsBudget) return a.fitsBudget ? -1 : 1;
      return a.estimatedTotal - b.estimatedTotal;
    });

    return {
      source: 'simulated',
      restaurants: results.slice(0, 3),
    };
  }

  let list = [...DELIVERY_RESTAURANTS];
  if (preference === 'veg') {
    // Pure veg restaurant floats first; others still have rich veg menus
    list.sort((a, b) => (b.vegOnly ? 1 : 0) - (a.vegOnly ? 1 : 0));
  }
  return {
    source: 'simulated',
    restaurants: list,
  };
}

/**
 * Fetch restaurant menu filtered by host preference.
 */
export async function getMenu(restaurantId, { preference = 'both' } = {}) {
  await delay(80);
  const fullMenu = MENUS[restaurantId] || MENUS['rest-biryani-adda'];
  const items = fullMenu.filter((item) => {
    if (preference === 'veg') return item.isVeg;
    if (preference === 'nonveg') return !item.isVeg || item.category === 'Drinks' || item.category === 'Desserts' || item.category === 'Sides';
    return true;
  });

  // For strict 'nonveg' preference indicator, keep mains strictly non-veg if available,
  // while still letting friends pair veg sides/drinks/desserts so combos work naturally.
  const cheapestItem = items.length > 0 ? Math.min(...items.map((i) => i.price)) : 0;

  return {
    source: 'simulated',
    restaurantId,
    items,
    cheapestItem,
  };
}

/**
 * Submit a mock group treat order.
 */
export async function placeOrder(orderPayload) {
  await delay(300);
  const code = Math.random().toString(36).substring(2, 7).toUpperCase();
  return {
    source: 'simulated',
    success: true,
    orderId: `TM-${code}`,
    placedAt: new Date().toISOString(),
    estimatedMinutes: '28–35 mins',
    status: 'CONFIRMED',
    summary: {
      restaurantName: orderPayload.restaurantName,
      hostTotal: orderPayload.hostTotal,
      budget: orderPayload.budget,
      savedUnderBudget: Math.max(0, orderPayload.budget - orderPayload.hostTotal),
    },
  };
}

/**
 * Create a mock dine-out table reservation.
 */
export async function bookTable(bookingPayload) {
  await delay(280);
  const code = Math.random().toString(36).substring(2, 7).toUpperCase();
  return {
    source: 'simulated',
    success: true,
    bookingId: `TB-${code}`,
    bookedAt: new Date().toISOString(),
    status: 'RESERVED',
    restaurantName: bookingPayload.restaurantName,
    slot: bookingPayload.slot,
    guests: bookingPayload.guests,
    note: bookingPayload.note || '',
  };
}
