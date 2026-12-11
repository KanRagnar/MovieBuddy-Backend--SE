/**
 * Hardcoded mock datasets for immediate availability when MongoDB is not configured.
 */

export const mockTitles = [
  {
    id: 1,
    title: 'Inception',
    poster: 'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg',
    description: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.',
    releaseDate: '2010-07-16',
    duration: 148,
    numOfSeasons: 0,
    numOfEpisodes: 0,
    genre: 'Sci-Fi'
  },
  {
    id: 2,
    title: 'Interstellar',
    poster: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    description: 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity survival.',
    releaseDate: '2014-11-07',
    duration: 169,
    numOfSeasons: 0,
    numOfEpisodes: 0,
    genre: 'Adventure'
  },
  {
    id: 3,
    title: 'Breaking Bad',
    poster: 'https://image.tmdb.org/t/p/w500/ggFHVNu6YYI5L9pCfOacjizRGt.jpg',
    description: 'A chemistry teacher diagnosed with inoperable lung cancer turns to manufacturing and selling methamphetamine with a former student.',
    releaseDate: '2008-01-20',
    duration: 45,
    numOfSeasons: 5,
    numOfEpisodes: 62,
    genre: 'Drama'
  },
  {
    id: 4,
    title: 'The Dark Knight',
    poster: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    description: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests.',
    releaseDate: '2008-07-18',
    duration: 152,
    numOfSeasons: 0,
    numOfEpisodes: 0,
    genre: 'Action'
<<<<<<< HEAD
=======
  },
  {
    id: 5,
    title: 'The Matrix',
    poster: 'https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg',
    description: 'A computer programmer discovers that reality is a simulated world and joins a rebellion to challenge it.',
    releaseDate: '1999-03-31',
    duration: 136,
    numOfSeasons: 0,
    numOfEpisodes: 0,
    genre: 'Sci-Fi'
  },
  {
    id: 6,
    title: 'Parasite',
    poster: 'https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg',
    description: 'A struggling family becomes entangled in the lives of a wealthy household, with unexpected consequences.',
    releaseDate: '2019-05-30',
    duration: 132,
    numOfSeasons: 0,
    numOfEpisodes: 0,
    genre: 'Thriller'
  },
  {
    id: 7,
    title: 'Spirited Away',
    poster: 'https://image.tmdb.org/t/p/w500/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg',
    description: 'A young girl enters a mysterious spirit world and must find her way home.',
    releaseDate: '2001-07-20',
    duration: 125,
    numOfSeasons: 0,
    numOfEpisodes: 0,
    genre: 'Animation'
  },
  {
    id: 8,
    title: 'Dune',
    poster: 'https://image.tmdb.org/t/p/w500/d5NXSklXo0qyIYkgV94XAgMIckC.jpg',
    description: 'A young noble travels to a dangerous desert planet whose most valuable resource could shape humanity\'s future.',
    releaseDate: '2021-09-15',
    duration: 155,
    numOfSeasons: 0,
    numOfEpisodes: 0,
    genre: 'Sci-Fi'
  },
  {
    id: 9,
    title: 'Everything Everywhere All at Once',
    poster: 'https://image.tmdb.org/t/p/w500/w3LxiVYdWWRvEVdn5RYq6jIqkb1.jpg',
    description: 'An overwhelmed laundromat owner is drawn into a multiverse-spanning mission to save her family.',
    releaseDate: '2022-03-24',
    duration: 140,
    numOfSeasons: 0,
    numOfEpisodes: 0,
    genre: 'Adventure'
  },
  {
    id: 10,
    title: 'Arrival',
    poster: 'https://image.tmdb.org/t/p/w500/x2FJsf1ElAgr63Y3PNPtJrcmpoe.jpg',
    description: 'A linguist works to communicate with visitors from beyond Earth as the world waits for answers.',
    releaseDate: '2016-09-01',
    duration: 116,
    numOfSeasons: 0,
    numOfEpisodes: 0,
    genre: 'Sci-Fi'
>>>>>>> main
  }
];

export const mockUsers = [
  {
    id: 1,
    userId: 'sampleuser',
<<<<<<< HEAD
    name: 'Alex Papadopoulos',
    age: 26,
    email: 'alex@moviebuddy.gr',
    password: 'samplepassword',
=======
    password: 'samplepassword',
    name: 'Alex Papadopoulos',
    age: 26,
    email: 'alex@moviebuddy.gr',
>>>>>>> main
    favoriteMovies: [1, 2],
    madeIn: 'Greece',
    job: 'Software Engineer',
    into: 'Sci-Fi, Thrillers, Hiking',
    education: 'ECE AUTH',
    sex: 'Male',
    isVisible: true,
<<<<<<< HEAD
    likedUsers: [2],
    matchedUsers: [2],
=======
    likedUsers: [2, 8],
    matchedUsers: [2, 8],
>>>>>>> main
    images: ['https://randomuser.me/api/portraits/men/32.jpg']
  },
  {
    id: 2,
    userId: 'eleni_k',
    name: 'Eleni Konstantinou',
    age: 25,
    email: 'eleni@moviebuddy.gr',
<<<<<<< HEAD
    password: 'password123',
=======
>>>>>>> main
    favoriteMovies: [1, 3],
    madeIn: 'Greece',
    job: 'UX Designer',
    into: 'Drama, Indie Films, Photography',
    education: 'Graphic Design',
    sex: 'Female',
    isVisible: true,
    likedUsers: [1],
    matchedUsers: [1],
    images: ['https://randomuser.me/api/portraits/women/44.jpg']
  },
  {
    id: 3,
    userId: 'nikos_m',
    name: 'Nikos Makris',
    age: 28,
    email: 'nikos@moviebuddy.gr',
<<<<<<< HEAD
    password: 'password123',
=======
>>>>>>> main
    favoriteMovies: [2, 4],
    madeIn: 'Greece',
    job: 'Data Analyst',
    into: 'Action, Sci-Fi, Gaming',
    education: 'Computer Science',
    sex: 'Male',
    isVisible: true,
    likedUsers: [],
    matchedUsers: [],
    images: ['https://randomuser.me/api/portraits/men/65.jpg']
<<<<<<< HEAD
=======
  },
  {
    id: 4,
    userId: 'maya_s',
    password: 'maya-pass-123',
    name: 'Maya Stavrou',
    age: 27,
    email: 'maya@moviebuddy.gr',
    favoriteMovies: [5, 6, 9],
    madeIn: 'Greece',
    job: 'Architect',
    into: 'Sci-Fi, Art, City walks',
    education: 'Architecture',
    sex: 'Female',
    isVisible: true,
    likedUsers: [5],
    matchedUsers: [5],
    images: ['https://randomuser.me/api/portraits/women/68.jpg']
  },
  {
    id: 5,
    userId: 'leo_p',
    password: 'leo-pass-123',
    name: 'Leonidas Pappas',
    age: 29,
    email: 'leo@moviebuddy.gr',
    favoriteMovies: [1, 5, 8],
    madeIn: 'Greece',
    job: 'Photographer',
    into: 'Thrillers, Travel, Photography',
    education: 'Visual Arts',
    sex: 'Male',
    isVisible: true,
    likedUsers: [4],
    matchedUsers: [4],
    images: ['https://randomuser.me/api/portraits/men/75.jpg']
  },
  {
    id: 6,
    userId: 'sofia_r',
    password: 'sofia-pass-123',
    name: 'Sofia Rallis',
    age: 24,
    email: 'sofia@moviebuddy.gr',
    favoriteMovies: [3, 7, 10],
    madeIn: 'Greece',
    job: 'Teacher',
    into: 'Animation, Drama, Cooking',
    education: 'Education',
    sex: 'Female',
    isVisible: true,
    likedUsers: [7],
    matchedUsers: [7],
    images: ['https://randomuser.me/api/portraits/women/29.jpg']
  },
  {
    id: 7,
    userId: 'ethan_c',
    password: 'ethan-pass-123',
    name: 'Ethan Cole',
    age: 31,
    email: 'ethan@moviebuddy.gr',
    favoriteMovies: [2, 4, 10],
    madeIn: 'United States',
    job: 'Product Designer',
    into: 'Adventure, Sci-Fi, Music',
    education: 'Industrial Design',
    sex: 'Male',
    isVisible: true,
    likedUsers: [6],
    matchedUsers: [6],
    images: ['https://randomuser.me/api/portraits/men/46.jpg']
  },
  {
    id: 8,
    userId: 'amira_k',
    password: 'amira-pass-123',
    name: 'Amira Khalil',
    age: 26,
    email: 'amira@moviebuddy.gr',
    favoriteMovies: [6, 8, 9],
    madeIn: 'Greece',
    job: 'Marine Biologist',
    into: 'Mystery, Nature, Documentaries',
    education: 'Marine Biology',
    sex: 'Female',
    isVisible: true,
    likedUsers: [1],
    matchedUsers: [1],
    images: ['https://randomuser.me/api/portraits/women/52.jpg']
>>>>>>> main
  }
];

export const mockReviews = [
  {
    id: 1,
    titleId: 1,
    userId: 1,
    comment: 'Mind-bending masterpiece! Nolan at his absolute best.',
    rate: 9,
    date: '2026-06-14'
  },
  {
    id: 2,
    titleId: 3,
    userId: 2,
    comment: 'Greatest TV series ever written.',
    rate: 10,
    date: '2026-07-02'
  }
];

export const mockTexts = [
  {
    id: 1,
    sender: 'sampleuser',
    receiver: 'eleni_k',
    script: 'Hey Eleni! Saw you also love Inception and Breaking Bad!',
    date: '2026-11-10'
  },
  {
    id: 2,
    sender: 'eleni_k',
    receiver: 'sampleuser',
    script: 'Hi Alex! Yes, huge fan of Nolan movies. Want to watch a movie this weekend?',
    date: '2026-11-10'
<<<<<<< HEAD
=======
  },
  {
    id: 3,
    sender: 'maya_s',
    receiver: 'leo_p',
    script: 'Have you seen Parasite yet? I think you would love it.',
    date: '2026-11-12'
  },
  {
    id: 4,
    sender: 'leo_p',
    receiver: 'maya_s',
    script: 'Not yet, but it is on my list. Want to watch it this week?',
    date: '2026-11-12'
  },
  {
    id: 5,
    sender: 'sofia_r',
    receiver: 'ethan_c',
    script: 'Spirited Away is still one of my favorite films. What do you think of it?',
    date: '2026-11-13'
  },
  {
    id: 6,
    sender: 'ethan_c',
    receiver: 'sofia_r',
    script: 'It is wonderful. The animation and music are unforgettable.',
    date: '2026-11-13'
  },
  {
    id: 7,
    sender: 'amira_k',
    receiver: 'sampleuser',
    script: 'I noticed we both like sci-fi. Have you watched Arrival?',
    date: '2026-11-14'
  },
  {
    id: 8,
    sender: 'sampleuser',
    receiver: 'amira_k',
    script: 'Yes, I really enjoyed it. The story stays with you afterwards.',
    date: '2026-11-14'
>>>>>>> main
  }
];
