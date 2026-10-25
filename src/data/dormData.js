// dormData.js - University and Hall Database

export const UNIVERSITIES = [
  {
    id: 'bentley',
    name: 'Bentley University',
    shortName: 'Bentley',
    location: 'Waltham, Massachusetts',
    mascot: 'Flex the Falcon',
    colors: { primary: '#002D62', secondary: '#41748D', accent: '#D9D9D6' },
    halls: [
      {
        id: 'miller',
        name: 'Nathan R. Miller Hall',
        yearBuilt: 1968,
        renovated: 'Recently Updated',
        hallType: 'First-Year Traditional Residence',
        floors: 3,
        description: 'First-year residence hall positioned on upper campus near the Student Center and dining hall. Paired with Slade Hall.',
        roomTypes: [
          {
            id: 'double',
            name: 'Standard Double Room',
            recommendedOccupancy: 2,
            sqft: 192,
            widthFeet: 12,
            lengthFeet: 16,
            heightFeet: 8.5,
            windowWall: 'north',
            doorWall: 'south',
            standardProvided: [
              { name: 'Twin XL Bed Frame & Mattress (38" x 80")', qty: 2, movable: true, adjustableHeight: true },
              { name: 'Study Desk (42" x 24" x 30")', qty: 2, movable: true },
              { name: 'Ergonomic Desk Chair', qty: 2, movable: true },
              { name: '3-Drawer Dresser (fits under bed)', qty: 2, movable: true },
              { name: 'Built-in Wardrobe / Closet (36" x 24" x 72")', qty: 2, movable: false },
              { name: 'Operable Window with Blinds', qty: 1, movable: false },
              { name: 'Radiator / Climate Convector', qty: 1, movable: false }
            ],
            bentleyRules: [
              'Max microwave power: 700 Watts',
              'Max refrigerator size: 3.2 cubic feet (Energy Star approved)',
              'Bed lofting kit available through Residential Center',
              'Wall hangings must use 3M Command strips (no nails or drilling)',
              'No open flames, candles, or exposed coil hot plates'
            ]
          },
          {
            id: 'single',
            name: 'Single Room',
            recommendedOccupancy: 1,
            sqft: 120,
            widthFeet: 10,
            lengthFeet: 12,
            heightFeet: 8.5,
            windowWall: 'north',
            doorWall: 'south',
            standardProvided: [
              { name: 'Twin XL Bed Frame & Mattress (38" x 80")', qty: 1, movable: true },
              { name: 'Study Desk (42" x 24" x 30")', qty: 1, movable: true },
              { name: 'Ergonomic Desk Chair', qty: 1, movable: true },
              { name: '3-Drawer Dresser', qty: 1, movable: true },
              { name: 'Built-in Wardrobe / Closet', qty: 1, movable: false }
            ],
            bentleyRules: [
              'Max refrigerator size: 3.2 cubic feet',
              'Command strips only for wall decor'
            ]
          },
          {
            id: 'triple',
            name: 'Enhanced Triple Room',
            recommendedOccupancy: 3,
            sqft: 250,
            widthFeet: 14,
            lengthFeet: 18,
            heightFeet: 8.5,
            windowWall: 'north',
            doorWall: 'south',
            standardProvided: [
              { name: 'Twin XL Bed Frame & Mattress', qty: 3, movable: true },
              { name: 'Study Desk & Chair', qty: 3, movable: true },
              { name: '3-Drawer Dresser', qty: 3, movable: true },
              { name: 'Wardrobes / Closets', qty: 3, movable: false }
            ],
            bentleyRules: [
              'Bunking beds recommended for optimal floor clearance'
            ]
          }
        ]
      },
      {
        id: 'slade',
        name: 'Slade Hall',
        yearBuilt: 1968,
        hallType: 'First-Year Traditional',
        floors: 3,
        description: 'Sister hall to Miller Hall, sharing identical suite layout and architectural footprints.',
        roomTypes: []
      },
      {
        id: 'trees',
        name: 'Trees Complex (Maple, Birch, Alder)',
        hallType: 'First-Year Traditional & Suite',
        floors: 3,
        description: 'Upper campus residence complex with courtyard setting.',
        roomTypes: []
      },
      {
        id: 'boylston',
        name: 'Boylston Hall',
        hallType: 'Upperclass Suite Style',
        floors: 4,
        description: 'Suite-style living featuring living rooms and shared kitchenettes.',
        roomTypes: []
      }
    ]
  },
  {
    id: 'harvard',
    name: 'Harvard University',
    shortName: 'Harvard',
    location: 'Cambridge, Massachusetts',
    mascot: 'John Harvard',
    halls: [
      { id: 'wigglesworth', name: 'Wigglesworth Hall', hallType: 'First-Year Yard Dorm' },
      { id: 'matthews', name: 'Matthews Hall', hallType: 'First-Year Yard Dorm' }
    ]
  },
  {
    id: 'bu',
    name: 'Boston University',
    shortName: 'BU',
    location: 'Boston, Massachusetts',
    mascot: 'Rhett the Boston Terrier',
    halls: [
      { id: 'warren', name: 'Warren Towers', hallType: 'Freshman High-Rise' },
      { id: 'west', name: 'West Campus (Claflin/Sleeper/Rich)', hallType: 'Freshman Traditional' }
    ]
  },
  {
    id: 'northeastern',
    name: 'Northeastern University',
    shortName: 'Northeastern',
    location: 'Boston, Massachusetts',
    mascot: 'Paws the Husky',
    halls: [
      { id: 'speare', name: 'Speare Hall', hallType: 'First-Year Living' },
      { id: 'white', name: 'White Hall', hallType: 'First-Year Living' }
    ]
  },
  {
    id: 'nyu',
    name: 'New York University',
    shortName: 'NYU',
    location: 'New York, New York',
    mascot: 'Bobcat',
    halls: [
      { id: 'weinstein', name: 'Weinstein Hall', hallType: 'First-Year Hall' },
      { id: 'rubin', name: 'Rubin Hall', hallType: 'First-Year Hall' }
    ]
  }
];

// Sample room numbers for Bentley Miller Hall
export const MILLER_SAMPLE_ROOMS = [
  'Miller 102', 'Miller 105', 'Miller 112', 'Miller 118',
  'Miller 204 (Corner View)', 'Miller 209', 'Miller 215', 'Miller 220',
  'Miller 301', 'Miller 308 (Top Floor Quiet)', 'Miller 314'
];
