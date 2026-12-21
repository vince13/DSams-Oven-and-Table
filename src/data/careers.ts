import type { JobPosition } from "@/types/careers";

/**
 * Internal draft review pack for the eight existing D Sams role write-ups.
 * These listings are not published vacancies. Public careers pages must not
 * display this pack until the owner approves each opening and BOMI publishes it.
 */
export const jobPositions: JobPosition[] = [
  {
    id: "job-baker",
    slug: "baker",
    title: "Baker",
    department: "Bakery",
    employmentType: "Full-time",
    workPattern: "Early shifts, including weekends",
    location: "D Sams Oven & Table · Court Area Okposi, Ohaozara LGA",
    summary:
      "Shape the bread our customers come back for, with care in every mix, proof and bake.",
    aboutRole:
      "We are looking for a hands-on baker who takes quiet pride in consistency. You will work with the bakery team to prepare breads, rolls and pastries for the shop and restaurant, keeping quality and freshness at the centre of each bake.",
    responsibilities: [
      "Prepare and bake breads, rolls, pastries and other assigned bakery products.",
      "Follow recipes, portion controls and production schedules consistently.",
      "Monitor dough development, proofing and baking quality from start to finish.",
      "Keep workstations, equipment and storage areas clean and organised.",
      "Label, store and rotate stock correctly to protect freshness.",
      "Work with the kitchen and shop teams to keep availability accurate.",
      "Follow all food safety, hygiene and workplace safety procedures.",
    ],
    requirements: [
      "Practical bakery or commercial bread-making experience.",
      "Comfort with early starts and the physical demands of a working bakery.",
      "A careful eye for consistency, texture and presentation.",
      "Ability to follow recipes and safety instructions reliably.",
      "Calm, collaborative approach during busy production periods.",
      "Willingness to learn the D Sams product standards.",
    ],
    niceToHave: [
      "Experience with sourdough, enriched breads or laminated pastries.",
      "Basic food-safety training or certification.",
      "Experience supplying a bakery counter, café or restaurant.",
    ],
    reportsTo: "Head Chef / Bakery Lead",
    openings: 1,
  },
  {
    id: "job-chef",
    slug: "chef",
    title: "Chef",
    department: "Kitchen",
    employmentType: "Full-time",
    workPattern: "Shift-based, including weekends",
    location: "D Sams Oven & Table · Court Area Okposi, Ohaozara LGA",
    summary:
      "Bring discipline and flavour to a menu built around generous, memorable plates.",
    aboutRole:
      "As Chef, you will support the Head Chef in delivering a consistent restaurant menu. The role is hands-on: preparing ingredients, cooking to standard, keeping a tidy section and communicating clearly through service.",
    responsibilities: [
      "Prepare and cook menu dishes to agreed recipes and presentation standards.",
      "Set up and manage an assigned kitchen section before service.",
      "Support timely service across breakfast, lunch and dinner periods.",
      "Follow stock rotation, portion control and wastage guidance.",
      "Maintain high standards of cleanliness and food hygiene.",
      "Report equipment, stock or service issues promptly.",
      "Support junior kitchen team members with practical guidance.",
    ],
    requirements: [
      "Professional cooking experience in a restaurant, café or similar setting.",
      "Confident knife skills and sound food preparation techniques.",
      "Knowledge of food hygiene and safe kitchen practice.",
      "Ability to remain steady, organised and respectful under pressure.",
      "Reliable timekeeping and clear communication.",
      "Flexibility to work a shift pattern that includes weekends.",
    ],
    niceToHave: [
      "Experience cooking Nigerian and contemporary dishes.",
      "Formal catering or culinary training.",
      "Experience working with high-volume breakfast or lunch service.",
    ],
    reportsTo: "Head Chef",
    openings: 1,
  },
  {
    id: "job-head-chef",
    slug: "head-chef",
    title: "Head Chef",
    department: "Kitchen",
    employmentType: "Full-time",
    workPattern: "Leadership role; flexible schedule including weekends",
    location: "D Sams Oven & Table · Court Area Okposi, Ohaozara LGA",
    summary:
      "Lead the kitchen with a strong standard, a calm presence and a genuine love for good food.",
    aboutRole:
      "This is a leadership role for a chef who can combine kitchen craft with people and operational discipline. You will translate approved menus into consistently excellent service, build a capable team and protect the standards behind every plate.",
    responsibilities: [
      "Lead day-to-day kitchen operations and set the standard for food quality.",
      "Plan menus, specials and preparation schedules with the business owner.",
      "Recruit, train, coach and support kitchen team members.",
      "Control food costs through portioning, stock management and waste reduction.",
      "Maintain food safety, hygiene and kitchen safety standards.",
      "Coordinate kitchen service with the restaurant and bakery teams.",
      "Review supplier quality, deliveries and kitchen equipment needs.",
      "Build a respectful, focused and collaborative kitchen culture.",
    ],
    requirements: [
      "Strong professional kitchen experience, including leadership responsibility.",
      "Confident menu execution, costing and kitchen planning skills.",
      "A current working knowledge of food-safety and hygiene practice.",
      "Experience training and developing a kitchen team.",
      "Excellent organisation and communication under service pressure.",
      "Sound judgement and accountability for kitchen performance.",
    ],
    niceToHave: [
      "Experience opening or scaling a restaurant kitchen.",
      "Formal culinary or hospitality qualification.",
      "Experience balancing restaurant and bakery production.",
      "Food-safety certification or trainer experience.",
    ],
    reportsTo: "Business Owner / Operations Lead",
    openings: 1,
  },
  {
    id: "job-waitress",
    slug: "waitress",
    title: "Waitress",
    department: "Front of House",
    employmentType: "Full-time",
    workPattern: "Shift-based, including weekends",
    location: "D Sams Oven & Table · Court Area Okposi, Ohaozara LGA",
    summary:
      "Make every guest feel expected, looked after and glad they chose D Sams.",
    aboutRole:
      "Our waitresses are the warm side of the restaurant. You will welcome guests, guide them through the menu, take orders accurately and keep the dining floor calm, clean and welcoming.",
    responsibilities: [
      "Welcome guests warmly and help them settle comfortably.",
      "Present the menu, answer questions and make suitable recommendations.",
      "Take food and drink orders accurately and pass them to the kitchen.",
      "Serve dishes and drinks promptly and courteously.",
      "Check back on guests and respond to reasonable requests.",
      "Prepare tables, maintain the dining area and support cleaning duties.",
      "Handle billing steps in line with the restaurant process.",
    ],
    requirements: [
      "Friendly, patient and genuinely service-minded approach.",
      "Clear spoken communication and confident numeracy.",
      "Ability to stay organised while managing several tables.",
      "Professional presentation and punctuality.",
      "Willingness to learn the menu and service standards.",
      "Flexibility to work shifts, including weekends.",
    ],
    niceToHave: [
      "Previous hospitality, restaurant or customer-service experience.",
      "Experience using a point-of-sale or table-ordering system.",
      "Ability to communicate in more than one Nigerian language.",
    ],
    reportsTo: "Supervisor",
    openings: 1,
  },
  {
    id: "job-waiter",
    slug: "waiter",
    title: "Waiter",
    department: "Front of House",
    employmentType: "Full-time",
    workPattern: "Shift-based, including weekends",
    location: "D Sams Oven & Table · Court Area Okposi, Ohaozara LGA",
    summary:
      "Be the attentive, knowledgeable presence that turns a good meal into a great visit.",
    aboutRole:
      "As Waiter, you will create a smooth and welcoming restaurant experience. This role works closely with the kitchen and cashier, carrying orders with care and representing D Sams with warmth and professionalism.",
    responsibilities: [
      "Welcome guests and guide them through the restaurant menu.",
      "Take and relay orders accurately, including dietary notes.",
      "Serve food and beverages promptly and to presentation standards.",
      "Maintain table settings, clean service areas and reset tables.",
      "Support the team during busy service and special events.",
      "Handle guest feedback with courtesy and escalate where needed.",
      "Complete opening and closing front-of-house duties as assigned.",
    ],
    requirements: [
      "Professional, friendly manner and clear communication.",
      "Ability to carry trays and stay active throughout a shift.",
      "Strong attention to detail and accuracy with orders.",
      "Reliable timekeeping and a team-first attitude.",
      "Willingness to follow service and safety procedures.",
      "Flexibility to work evenings and weekends.",
    ],
    niceToHave: [
      "Restaurant or hotel service experience.",
      "Menu knowledge from a food-led hospitality environment.",
      "Basic point-of-sale experience.",
    ],
    reportsTo: "Supervisor",
    openings: 1,
  },
  {
    id: "job-cashier",
    slug: "cashier",
    title: "Cashier",
    department: "Front of House",
    employmentType: "Full-time",
    workPattern: "Shift-based, including weekends",
    location: "D Sams Oven & Table · Court Area Okposi, Ohaozara LGA",
    summary:
      "Keep the final step of the customer journey clear, accurate and genuinely friendly.",
    aboutRole:
      "Our Cashier manages payments, receipts and the front counter with accuracy and ease. You will help customers with orders, keep the counter presentable and make each transaction feel like part of a thoughtful experience.",
    responsibilities: [
      "Process customer payments accurately through the approved system.",
      "Issue receipts and maintain clear transaction records.",
      "Reconcile cash and sales at the start or end of a shift.",
      "Handle customer questions about orders, pricing and availability.",
      "Keep the payment area clean, organised and secure.",
      "Coordinate collection orders with the kitchen and service teams.",
      "Follow all finance, refund and escalation procedures.",
    ],
    requirements: [
      "Strong numeracy, accuracy and attention to detail.",
      "Experience handling cash or processing payments is preferred.",
      "Friendly, unflustered and professional customer manner.",
      "Integrity and comfort following financial controls.",
      "Basic record-keeping ability and digital confidence.",
      "Availability for a shift pattern including weekends.",
    ],
    niceToHave: [
      "Point-of-sale or retail cashier experience.",
      "Experience reconciling end-of-day sales.",
      "Bakery, restaurant or food-retail experience.",
    ],
    reportsTo: "Supervisor",
    openings: 1,
  },
  {
    id: "job-supervisor",
    slug: "supervisor-hr-training-operations",
    title: "Supervisor — HR, Training & Operations",
    department: "Operations",
    employmentType: "Full-time leadership",
    workPattern: "Rotational leadership schedule including weekends",
    location: "D Sams Oven & Table · Court Area Okposi, Ohaozara LGA",
    summary:
      "Help build the team, the standards and the systems that make every shift work well.",
    aboutRole:
      "This blended leadership role looks after the people and the day-to-day operation. You will coordinate service, support staff development and strengthen the practical HR and training routines that help a young business grow with care.",
    responsibilities: [
      "Coordinate daily operations across front of house, bakery, kitchen and shop.",
      "Support rota planning, attendance tracking and shift handovers.",
      "Help recruit, onboard, train and develop team members.",
      "Maintain simple HR records and support policy compliance.",
      "Coach service standards, hygiene discipline and safe working practice.",
      "Handle customer concerns and escalate where necessary.",
      "Monitor stock, cleanliness, cash controls and opening/closing routines.",
      "Identify process improvements and communicate them clearly to leadership.",
    ],
    requirements: [
      "Supervisory experience in hospitality, food retail or a comparable operation.",
      "Confident communication with staff, customers and leadership.",
      "Working knowledge of HR routines such as onboarding and performance support.",
      "Ability to train and coach a multi-disciplinary team.",
      "Sound judgment, discretion and attention to detail.",
      "Comfort using basic digital systems for rotas and records.",
      "Availability for a rotational schedule including weekends.",
    ],
    niceToHave: [
      "An HR, business or hospitality qualification.",
      "Experience opening a new food or retail location.",
      "Food-safety, first-aid or train-the-trainer certification.",
      "Experience with HACCP or formal quality systems.",
    ],
    reportsTo: "Business Owner / Operations Lead",
    openings: 1,
  },
  {
    id: "job-cleaner",
    slug: "cleaner",
    title: "Cleaner",
    department: "Operations",
    employmentType: "Full-time",
    workPattern: "Shift-based, including weekends",
    location: "D Sams Oven & Table · Court Area Okposi, Ohaozara LGA",
    summary:
      "Protect the care customers can see and the hygiene standards they cannot.",
    aboutRole:
      "Our Cleaner helps keep the entire food environment safe, welcoming and well presented. You will follow a daily cleaning plan across the restaurant, kitchen and public areas, with pride in the details that improve every guest experience.",
    responsibilities: [
      "Complete scheduled cleaning across dining areas, kitchen and other assigned spaces.",
      "Clean floors, surfaces, washrooms and high-touch points to an agreed standard.",
      "Support basic hygiene duties in line with food-safety procedures.",
      "Manage cleaning supplies responsibly and report low stock.",
      "Use cleaning chemicals safely and according to label instructions.",
      "Report maintenance, pest-control or hygiene concerns promptly.",
      "Coordinate with the team to keep cleaning activity safe during service.",
    ],
    requirements: [
      "A careful, thorough approach to cleaning and hygiene.",
      "Ability to follow safe handling and dilution instructions.",
      "Physical stamina for a practical, active role.",
      "Reliable timekeeping and a respectful, cooperative manner.",
      "Willingness to follow food-safety and workplace rules.",
      "Flexibility to work early, late or weekend shifts as assigned.",
    ],
    niceToHave: [
      "Commercial or food-premises cleaning experience.",
      "Knowledge of food-safe cleaning practices.",
      "Basic health-and-safety training.",
    ],
    reportsTo: "Supervisor",
    openings: 1,
  },
];

export function getJobBySlug(slug: string): JobPosition | undefined {
  return jobPositions.find((job) => job.slug === slug);
}

export const jobDepartments = [
  "All roles",
  "Bakery",
  "Kitchen",
  "Front of House",
  "Operations",
] as const;
