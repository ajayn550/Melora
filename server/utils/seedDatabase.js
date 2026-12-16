import { User } from '../models/User.js';
import { SellerProfile } from '../models/SellerProfile.js';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { CustomRequest } from '../models/CustomRequest.js';
import { Message } from '../models/Message.js';
import { Notification } from '../models/Notification.js';

const SEED_CATEGORIES = [
  { name: 'Handmade Jewellery', slug: 'handmade-jewellery', shortDescription: 'Polymer clay earrings, beaded bracelets & brass pieces', image: '/images/cat-jewellery.jpg', iconName: 'Gem' },
  { name: 'Crochet Products', slug: 'crochet-products', shortDescription: 'Tote bags, plushies, coasters & soft yarn accessories', image: '/images/cat-crochet.jpg', iconName: 'Sparkles' },
  { name: 'Art and Paintings', slug: 'art-and-paintings', shortDescription: 'Botanical gouache, custom portraits & canvas prints', image: '/images/cat-art.jpg', iconName: 'Palette' },
  { name: 'Customized Gifts', slug: 'customized-gifts', shortDescription: 'Personalized hampers, calligraphy cards & keepsakes', image: '/images/cat-gifts.jpg', iconName: 'Gift' },
  { name: 'Clothing and Accessories', slug: 'clothing-and-accessories', shortDescription: 'Hand-embroidered totes, scarves & scrunchies', image: '/images/cat-clothing.jpg', iconName: 'Shirt' },
  { name: 'Home Decor', slug: 'home-decor', shortDescription: 'Terracotta vases, macrame hangings & soy candles', image: '/images/cat-decor.jpg', iconName: 'Lamp' },
  { name: 'Handmade Crafts', slug: 'handmade-crafts', shortDescription: 'Resin trays, ceramic trinket dishes & wooden coasters', image: '/images/cat-crafts.jpg', iconName: 'Scissors' },
  { name: 'Food Products', slug: 'food-products', shortDescription: 'Small-batch bakes, spiced honey & homemade snacks', image: '/images/cat-food.jpg', iconName: 'Cookie' },
];

/**
 * Seeds MongoDB with realistic sample records if the Users collection is empty.
 * Safe and idempotent to call on server startup.
 */
export async function seedDatabaseIfEmpty() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) return;

  console.log('Seeding MELORA MongoDB database with initial demo data...');

  const demoPassword = process.env.DEMO_SEED_PASSWORD || 'melora123';

  // 1. Users (Buyer, 4 Sellers, Admin)
  const buyerUser = await User.create({
    fullName: 'Aarav Sharma',
    email: 'buyer@melora.demo',
    phone: '+91 98765 43210',
    password: demoPassword,
    role: 'buyer',
    location: 'Campus Hostels, Block C',
  });

  const sellerUser1 = await User.create({
    fullName: 'Ananya Nair',
    email: 'seller@melora.demo',
    phone: '+91 98201 11442',
    password: demoPassword,
    role: 'seller',
    location: 'Campus Craft Hub, Block B',
  });

  const sellerUser2 = await User.create({
    fullName: 'Meera Kulkarni',
    email: 'meera@melora.demo',
    phone: '+91 98201 22334',
    password: demoPassword,
    role: 'seller',
    location: 'Indiranagar Community',
  });

  const sellerUser3 = await User.create({
    fullName: 'Rohan Verma',
    email: 'rohan@melora.demo',
    phone: '+91 98201 33445',
    password: demoPassword,
    role: 'seller',
    location: 'Student Innovation Cell',
  });

  const sellerUser4 = await User.create({
    fullName: 'Kavya & Aarav',
    email: 'kavya@melora.demo',
    phone: '+91 98201 44556',
    password: demoPassword,
    role: 'seller',
    location: 'East Hostel Kitchen Collective',
  });

  await User.create({
    fullName: 'MELORA Coordinator',
    email: 'admin@melora.demo',
    phone: '+91 98000 00001',
    password: demoPassword,
    role: 'admin',
    location: 'MELORA Administration',
  });

  // 2. Seller Profiles
  const [sp1, sp2, sp3, sp4] = await SellerProfile.create([
    {
      userId: sellerUser1._id,
      name: 'Ananya Nair',
      businessName: 'Clay & Copper Studio',
      roleTag: 'Student Maker',
      location: 'Campus Craft Hub, Block B',
      specialty: 'Sculpted polymer clay earrings & speckled ceramic dishes',
      bio: 'Final-year design student crafting lightweight terracotta-toned jewellery and small trinket dishes between studio classes.',
      avatar: '/images/seller-ananya.svg',
      customOrdersAvailable: true,
      rating: 4.9,
      featured: true,
    },
    {
      userId: sellerUser2._id,
      name: 'Meera Kulkarni',
      businessName: 'Warm Stitch Collective',
      roleTag: 'Home Studio',
      location: 'Indiranagar Community',
      specialty: 'Hand-crocheted market totes, coasters & cotton scarves',
      bio: 'Turning 12 years of crochet passion into a neighborhood micro-studio creating durable everyday cotton bags and giftables.',
      avatar: '/images/seller-meera.svg',
      customOrdersAvailable: true,
      rating: 4.9,
      featured: true,
    },
    {
      userId: sellerUser3._id,
      name: 'Rohan Verma',
      businessName: 'Oakleaf Paperie & Art',
      roleTag: 'Campus Illustrator',
      location: 'Student Innovation Cell',
      specialty: 'Gouache botanicals & personalized graduation gift boxes',
      bio: 'Painting miniature landscapes and curating thoughtful personalized gift hampers for birthdays, farewells, and college fests.',
      avatar: '/images/seller-rohan.svg',
      customOrdersAvailable: true,
      rating: 4.8,
      featured: true,
    },
    {
      userId: sellerUser4._id,
      name: 'Kavya & Aarav',
      businessName: 'Hearth & Honey Kitchen',
      roleTag: 'Micro-Bakery',
      location: 'East Hostel Kitchen Collective',
      specialty: 'Small-batch spiced honey, almond cookies & granola jars',
      bio: 'Two food-science undergraduates baking preservative-free treats in small weekend batches for campus events and gifting.',
      avatar: '/images/seller-kavya.svg',
      customOrdersAvailable: false,
      rating: 4.8,
      featured: true,
    },
  ]);

  // 3. Categories
  await Category.create(SEED_CATEGORIES);

  // 4. Products (16 items across all 8 categories)
  const createdProducts = await Product.create([
    {
      sellerId: sp1._id, userId: sellerUser1._id, sellerName: sp1.businessName,
      name: 'Terracotta Arch Polymer Earrings', price: 449,
      category: 'Handmade Jewellery', categorySlug: 'handmade-jewellery',
      image: '/images/cat-jewellery.jpg', gallery: ['/images/cat-jewellery.jpg', '/images/hero-artisan.jpg'],
      shortDescription: 'Feather-light matte clay arches paired with hypoallergenic brass hoops.',
      description: 'Hand-sculpted in small campus batches using conditioned polymer clay and nickel-free brushed brass findings.',
      materials: 'Polymer clay, hypoallergenic brushed brass', turnaroundDays: '2–3 days',
      stock: 12, isTrending: true, isFeatured: true, isCustomizable: true, rating: 4.9,
    },
    {
      sellerId: sp2._id, userId: sellerUser2._id, sellerName: sp2.businessName,
      name: 'Oatmeal & Terracotta Crochet Tote', price: 899,
      category: 'Crochet Products', categorySlug: 'crochet-products',
      image: '/images/cat-crochet.jpg', gallery: ['/images/cat-crochet.jpg', '/images/hero-artisan.jpg'],
      shortDescription: 'Sturdy combed-cotton tote bag stitched by hand for books and daily errands.',
      description: 'Hand-crocheted with tight double-stranded 100% combed cotton yarn built to carry textbooks and laptops.',
      materials: '100% combed cotton yarn', turnaroundDays: '4–5 days',
      stock: 6, isTrending: true, isFeatured: true, isCustomizable: true, rating: 4.9,
    },
    {
      sellerId: sp3._id, userId: sellerUser3._id, sellerName: sp3.businessName,
      name: 'Botanical Gouache Framed Print', price: 650,
      category: 'Art and Paintings', categorySlug: 'art-and-paintings',
      image: '/images/cat-art.jpg', gallery: ['/images/cat-art.jpg', '/images/cat-gifts.jpg'],
      shortDescription: 'Original warm-toned botanical study on textured 300gsm cotton paper.',
      description: 'Painted with archival artist gouache on deckle-edge cotton paper and framed in natural light oak.',
      materials: 'Artist gouache, 300gsm cotton paper, oak wood frame', turnaroundDays: '3–4 days',
      stock: 8, isTrending: true, isFeatured: true, isCustomizable: true, rating: 4.8,
    },
    {
      sellerId: sp3._id, userId: sellerUser3._id, sellerName: sp3.businessName,
      name: 'Personalized Keepsake Candle Hamper', price: 1150,
      category: 'Customized Gifts', categorySlug: 'customized-gifts',
      image: '/images/cat-gifts.jpg', gallery: ['/images/cat-gifts.jpg', '/images/cat-art.jpg'],
      shortDescription: 'Hand-poured amber soy candle, pressed flower bookmark & custom calligraphy note.',
      description: 'Curated celebration box featuring a soy candle, crochet keepsake pouch, and hand-lettered card.',
      materials: 'Soy wax, dried botanicals, cotton pouch, handmade paper', turnaroundDays: '3 days',
      stock: 10, isTrending: true, isFeatured: true, isCustomizable: true, rating: 4.9,
    },
    {
      sellerId: sp2._id, userId: sellerUser2._id, sellerName: sp2.businessName,
      name: 'Hand-Embroidered Wildflower Tote', price: 720,
      category: 'Clothing and Accessories', categorySlug: 'clothing-and-accessories',
      image: '/images/cat-clothing.jpg', gallery: ['/images/cat-clothing.jpg', '/images/cat-crochet.jpg'],
      shortDescription: 'Heavyweight unbleached canvas tote accented with delicate hand embroidery.',
      description: '12oz natural cotton canvas featuring hand-stitched terracotta and sage wildflower motifs.',
      materials: '12oz unbleached cotton canvas, embroidery floss', turnaroundDays: '3–4 days',
      stock: 9, isTrending: true, isFeatured: false, isCustomizable: true, rating: 4.8,
    },
    {
      sellerId: sp1._id, userId: sellerUser1._id, sellerName: sp1.businessName,
      name: 'Matte Terracotta Bud Vase & Coaster', price: 790,
      category: 'Home Decor', categorySlug: 'home-decor',
      image: '/images/cat-decor.jpg', gallery: ['/images/cat-decor.jpg', '/images/hero-artisan.jpg'],
      shortDescription: 'Minimalist hand-finished ceramic bud vase paired with a woven cotton coaster.',
      description: 'Wheel-thrown earthenware bud vase finished in raw terracotta slip—ideal for desks and shelves.',
      materials: 'Wheel-thrown terracotta clay, woven cotton', turnaroundDays: '2 days',
      stock: 7, isTrending: true, isFeatured: true, isCustomizable: false, rating: 4.9,
    },
    {
      sellerId: sp1._id, userId: sellerUser1._id, sellerName: sp1.businessName,
      name: 'Speckled Ceramic Trinket Dish Set', price: 560,
      category: 'Handmade Crafts', categorySlug: 'handmade-crafts',
      image: '/images/cat-crafts.jpg', gallery: ['/images/cat-crafts.jpg', '/images/cat-jewellery.jpg'],
      shortDescription: 'Set of two glazed ceramic ring dishes crafted for bedside tables and desks.',
      description: 'Hand-pinched stoneware trinket dishes finished with a satin speckle glaze.',
      materials: 'Speckled stoneware clay, satin glaze', turnaroundDays: '3–4 days',
      stock: 14, isTrending: false, isFeatured: true, isCustomizable: true, rating: 4.8,
    },
    {
      sellerId: sp4._id, userId: sellerUser4._id, sellerName: sp4.businessName,
      name: 'Spiced Wild Honey & Almond Cookie Box', price: 495,
      category: 'Food Products', categorySlug: 'food-products',
      image: '/images/cat-food.jpg', gallery: ['/images/cat-food.jpg', '/images/cat-gifts.jpg'],
      shortDescription: 'Small-batch cinnamon-infused honey jar paired with six crisp oat-almond cookies.',
      description: 'Baked fresh every weekend in our campus micro-bakery using oats, roasted almonds, and raw honey.',
      materials: 'Rolled oats, almonds, raw honey, Ceylon cinnamon', turnaroundDays: '1–2 days',
      stock: 15, isTrending: false, isFeatured: true, isCustomizable: false, rating: 4.9,
    },
    {
      sellerId: sp1._id, userId: sellerUser1._id, sellerName: sp1.businessName,
      name: 'Pressed Daisy Resin Pendant Necklace', price: 380,
      category: 'Handmade Jewellery', categorySlug: 'handmade-jewellery',
      image: '/images/cat-jewellery.jpg', gallery: ['/images/cat-jewellery.jpg', '/images/hero-artisan.jpg'],
      shortDescription: 'Real dried meadow daisy preserved in UV-resistant crystal bezel.',
      description: 'Delicate everyday pendant featuring real pressed wildflowers on an 18-inch brass chain.',
      materials: 'Pressed wildflowers, clear resin, brass chain', turnaroundDays: '2–3 days',
      stock: 11, isTrending: false, isFeatured: false, isCustomizable: true, rating: 4.7,
    },
    {
      sellerId: sp2._id, userId: sellerUser2._id, sellerName: sp2.businessName,
      name: 'Sage & Cream Crochet Coaster Quartet', price: 340,
      category: 'Crochet Products', categorySlug: 'crochet-products',
      image: '/images/cat-crochet.jpg', gallery: ['/images/cat-crochet.jpg', '/images/cat-decor.jpg'],
      shortDescription: 'Set of four thick, washable cotton-yarn mug coasters in earthy neutrals.',
      description: 'Absorbent scalloped coasters that protect study desks from hot drinks.',
      materials: '100% cotton yarn', turnaroundDays: '2 days',
      stock: 18, isTrending: false, isFeatured: false, isCustomizable: true, rating: 4.8,
    },
    {
      sellerId: sp3._id, userId: sellerUser3._id, sellerName: sp3.businessName,
      name: 'Custom Pet or Portrait Watercolor Mini', price: 1290,
      category: 'Art and Paintings', categorySlug: 'art-and-paintings',
      image: '/images/cat-art.jpg', gallery: ['/images/cat-art.jpg', '/images/cat-gifts.jpg'],
      shortDescription: 'Hand-painted 5x7 portrait illustration from your favorite photo.',
      description: 'Send a reference photo via Custom Requests and receive an archival watercolor portrait.',
      materials: 'Watercolor, archival ink, 300gsm paper', turnaroundDays: '5–6 days',
      stock: 5, isTrending: false, isFeatured: true, isCustomizable: true, rating: 5.0,
    },
    {
      sellerId: sp3._id, userId: sellerUser3._id, sellerName: sp3.businessName,
      name: 'Campus Farewell Memory Box', price: 1450,
      category: 'Customized Gifts', categorySlug: 'customized-gifts',
      image: '/images/cat-gifts.jpg', gallery: ['/images/cat-gifts.jpg', '/images/hero-artisan.jpg'],
      shortDescription: 'Curated wooden keepsake box with polaroid prints, crochet charm & custom card.',
      description: 'Personalized keepsake box built for graduations, club farewells, and milestone birthdays.',
      materials: 'Pinewood box, cotton twine, handmade cardstock', turnaroundDays: '4 days',
      stock: 7, isTrending: false, isFeatured: false, isCustomizable: true, rating: 4.9,
    },
    {
      sellerId: sp2._id, userId: sellerUser2._id, sellerName: sp2.businessName,
      name: 'Block-Printed Terracotta Linen Scarf', price: 680,
      category: 'Clothing and Accessories', categorySlug: 'clothing-and-accessories',
      image: '/images/cat-clothing.jpg', gallery: ['/images/cat-clothing.jpg', '/images/hero-artisan.jpg'],
      shortDescription: 'Breathable cotton-linen scarf hand-stamped using carved wooden blocks.',
      description: 'Soft lightweight wrap stamped in natural terracotta botanical patterns.',
      materials: 'Cotton-linen blend, natural pigment dyes', turnaroundDays: '2 days',
      stock: 8, isTrending: false, isFeatured: false, isCustomizable: false, rating: 4.7,
    },
    {
      sellerId: sp1._id, userId: sellerUser1._id, sellerName: sp1.businessName,
      name: 'Hand-Thrown Terracotta Desk Mug', price: 520,
      category: 'Home Decor', categorySlug: 'home-decor',
      image: '/images/cat-decor.jpg', gallery: ['/images/cat-decor.jpg', '/images/cat-crafts.jpg'],
      shortDescription: 'Ergonomic 280ml stoneware-terracotta mug sealed for warm chai and coffee.',
      description: 'Tactile ribbed exterior with a smooth food-safe interior glaze.',
      materials: 'High-fired clay, food-safe clear glaze', turnaroundDays: '3–4 days',
      stock: 10, isTrending: false, isFeatured: false, isCustomizable: true, rating: 4.8,
    },
    {
      sellerId: sp1._id, userId: sellerUser1._id, sellerName: sp1.businessName,
      name: 'Handcrafted Linen & Clay Study Organizer', price: 620,
      category: 'Handmade Crafts', categorySlug: 'handmade-crafts',
      image: '/images/cat-crafts.jpg', gallery: ['/images/cat-crafts.jpg', '/images/hero-artisan.jpg'],
      shortDescription: 'Ceramic pen cup and catchall dish combo for tidy creative workspaces.',
      description: 'Keeps brushes, fountain pens, and small desk accessories neatly organized.',
      materials: 'Stoneware clay, matte glaze', turnaroundDays: '3 days',
      stock: 9, isTrending: false, isFeatured: false, isCustomizable: true, rating: 4.7,
    },
    {
      sellerId: sp4._id, userId: sellerUser4._id, sellerName: sp4.businessName,
      name: 'Dark Chocolate & Roasted Hazelnut Granola', price: 420,
      category: 'Food Products', categorySlug: 'food-products',
      image: '/images/cat-food.jpg', gallery: ['/images/cat-food.jpg', '/images/hero-artisan.jpg'],
      shortDescription: 'Crunchy maple-toasted oat granola packed in reusable glass jars (350g).',
      description: 'Wholesome breakfast blend baked with rolled oats, cacao nibs, and roasted hazelnuts.',
      materials: 'Rolled oats, hazelnuts, dark chocolate, raw honey', turnaroundDays: '1–2 days',
      stock: 20, isTrending: false, isFeatured: false, isCustomizable: false, rating: 4.9,
    },
  ]);

  // 5. Seed Orders
  await Order.create([
    {
      orderCode: 'ORD-2401',
      buyerId: buyerUser._id,
      buyerName: buyerUser.fullName,
      buyerPhone: buyerUser.phone,
      deliveryAddress: 'Room 204, Hostel Block C, Campus Road',
      notes: 'Please wrap nicely — it is a birthday gift.',
      sellerId: sp1._id,
      sellerName: sp1.businessName,
      items: [
        {
          productId: createdProducts[0]._id,
          name: createdProducts[0].name,
          price: createdProducts[0].price,
          quantity: 1,
          image: createdProducts[0].image,
        },
        {
          productId: createdProducts[6]._id,
          name: createdProducts[6].name,
          price: createdProducts[6].price,
          quantity: 1,
          image: createdProducts[6].image,
        },
      ],
      subtotal: 1009,
      deliveryFee: 0,
      total: 1009,
      status: 'Processing',
    },
    {
      orderCode: 'ORD-2398',
      buyerId: buyerUser._id,
      buyerName: buyerUser.fullName,
      buyerPhone: buyerUser.phone,
      deliveryAddress: 'Room 204, Hostel Block C, Campus Road',
      notes: '',
      sellerId: sp2._id,
      sellerName: sp2.businessName,
      items: [
        {
          productId: createdProducts[1]._id,
          name: createdProducts[1].name,
          price: createdProducts[1].price,
          quantity: 1,
          image: createdProducts[1].image,
        },
      ],
      subtotal: 899,
      deliveryFee: 0,
      total: 899,
      status: 'Completed',
    },
  ]);

  // 6. Seed Custom Requests
  await CustomRequest.create([
    {
      requestCode: 'REQ-501',
      buyerId: buyerUser._id,
      buyerName: buyerUser.fullName,
      sellerId: sp1._id,
      sellerName: sp1.businessName,
      productId: createdProducts[0]._id,
      productName: createdProducts[0].name,
      title: 'Pastel Sage & Gold Fest Set (6 Pairs)',
      designDescription:
        'Need 6 matching pairs of lightweight arch earrings in sage green, warm cream, and gold flakes for our college cultural club welcome kits.',
      quantity: 6,
      budget: 2400,
      preferredDate: '2026-12-22',
      referenceImage: '/images/cat-jewellery.jpg',
      status: 'Quoted',
      sellerProposal: {
        proposedPrice: 2350,
        estimatedDays: '5 days',
        responseNote:
          'I can craft all 6 pairs in sage + cream with individual kraft gift cards and deliver by Dec 20.',
        respondedAt: new Date(),
      },
    },
  ]);

  // 7. Seed Messages
  const convKey1 = `${buyerUser._id}_${sp1._id}`;
  await Message.create([
    {
      conversationKey: convKey1,
      buyerId: buyerUser._id,
      buyerName: buyerUser.fullName,
      sellerId: sp1._id,
      sellerName: sp1.name,
      businessName: sp1.businessName,
      senderId: buyerUser._id,
      senderName: buyerUser.fullName,
      senderRole: 'buyer',
      text: 'Hi Ananya! Can the terracotta arch earrings be customized in sage green for our club kits?',
      readByBuyer: true,
      readBySeller: true,
    },
    {
      conversationKey: convKey1,
      buyerId: buyerUser._id,
      buyerName: buyerUser.fullName,
      sellerId: sp1._id,
      sellerName: sp1.name,
      businessName: sp1.businessName,
      senderId: sellerUser1._id,
      senderName: sp1.name,
      senderRole: 'seller',
      text: 'Hi Aarav! Yes, definitely. I sent a quote on your Custom Request REQ-501—6 pairs will take 5 days.',
      readByBuyer: false,
      readBySeller: true,
    },
  ]);

  // 8. Seed Notifications
  await Notification.create([
    {
      userId: buyerUser._id,
      type: 'custom_request',
      title: 'Custom quote received',
      message: 'Clay & Copper Studio sent a proposal for REQ-501.',
      link: '/buyer-dashboard?tab=requests',
      isRead: false,
    },
    {
      userId: sellerUser1._id,
      type: 'order',
      title: 'Order ORD-2401 active',
      message: 'Aarav Sharma ordered 2 items from Clay & Copper Studio.',
      link: '/seller-dashboard?tab=orders',
      isRead: false,
    },
  ]);

  console.log('MELORA MongoDB seed complete.');
}
