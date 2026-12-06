import type { CeremonyIllustrationType } from '../components/CeremonyIllustration';

export interface SceneConfig {
  id: string;
  label: string;
  imageSrc: string;
  /** Portrait focal point (object-position) so architectural details & mandap stay centered on mobile */
  mobileFocalPoint: string;
  /** Progress range [start, end] within the 0..1 opening timeline */
  progressRange: [number, number];
}

export interface MemoryPhoto {
  id: string;
  src: string;
  alt: string;
  aspectRatio: '1 / 1' | '4 / 3' | '3 / 2';
  sizeType: 'square' | 'landscape';
  focalPoint: string;
}

export interface WeddingEvent {
  id: string;
  category: 'pre-wedding' | 'wedding' | 'post-wedding';
  englishTitle: string;
  marathiTitle: string;
  date: string;
  day: string;
  startTime: string;
  endTime?: string;
  venue: string;
  description: string;
  photoSrc: string;
  focalPoint: string;
  illustration: CeremonyIllustrationType;
  accentColor: string;
  dressCode?: string;
  mapUrl?: string;
  visible: boolean;
  isMainCeremony?: boolean;
}

export interface WeddingConfig {
  couple: {
    bride: string;
    groom: string;
    monogram: string;
  };
  identity: {
    theme: string;
    marathiTitle: string;
    introLine: string;
    familiesLine: string;
    continuePrompt: string;
  };
  whereItAllStarted: {
    chapterLabel: string;
    heading: string;
    subheading: string;
    photos: MemoryPhoto[];
  };
  celebrations: {
    heading: string;
    supportingHeading: string;
    introLine: string;
    events: WeddingEvent[];
  };
  media: {
    continuousVideoSrc: string;
    posterSrc: string;
    backgroundAudioSrc: string;
    scenes: SceneConfig[];
  };
  scroll: {
    openingHeightVh: number;
  };
  countdown: {
    weddingIso: string;
    dateLabel: string;
    timeLabel: string;
    ceremonyLabel: string;
    venueDisplay: string;
    countdownWindowDays: number;
    demoNotice: string;
  };
  families: {
    brideFamily: {
      titleEn: string;
      titleMr: string;
      surname: string;
      motherName: string;
      fatherName: string;
      grandparents?: string;
      photoSrc: string;
    };
    groomFamily: {
      titleEn: string;
      titleMr: string;
      surname: string;
      motherName: string;
      fatherName: string;
      grandparents?: string;
      photoSrc: string;
    };
  };
  rsvp: {
    endpointUrl: string;
    venuePhotoSrc: string;
    venueAddress: string;
    mapUrl: string;
  };
}

export const WEDDING_CONFIG: WeddingConfig = {
  couple: {
    bride: 'Aarohi',
    groom: 'Siddharth',
    monogram: 'A & S',
  },
  identity: {
    theme: 'The Winding Road to Forever',
    marathiTitle: 'ऋणानुबंध',
    introLine: 'Every beautiful journey begins somewhere.',
    familiesLine: 'Together with our families',
    continuePrompt: 'Scroll to enter the next chapter',
  },
  whereItAllStarted: {
    chapterLabel: 'Chapter One',
    heading: 'Where It All Started',
    subheading: 'Every love story has a first page.',
    photos: [
      {
        id: 'memory-01',
        src: '/assets/demo/1.webp',
        alt: 'Aarohi and Siddharth — Where It All Started 01',
        aspectRatio: '3 / 2',
        sizeType: 'landscape',
        focalPoint: '50% 35%',
      },
      {
        id: 'memory-02',
        src: '/assets/demo/2.webp',
        alt: 'Aarohi and Siddharth — Where It All Started 02',
        aspectRatio: '1 / 1',
        sizeType: 'square',
        focalPoint: '50% 30%',
      },
      {
        id: 'memory-03',
        src: '/assets/demo/3.webp',
        alt: 'Aarohi and Siddharth — Where It All Started 03',
        aspectRatio: '4 / 3',
        sizeType: 'landscape',
        focalPoint: '50% 35%',
      },
      {
        id: 'memory-04',
        src: '/assets/demo/4.webp',
        alt: 'Aarohi and Siddharth — Where It All Started 04',
        aspectRatio: '1 / 1',
        sizeType: 'square',
        focalPoint: '50% 30%',
      },
      {
        id: 'memory-05',
        src: '/assets/demo/5.webp',
        alt: 'Aarohi and Siddharth — Where It All Started 05',
        aspectRatio: '3 / 2',
        sizeType: 'landscape',
        focalPoint: '50% 35%',
      },
      {
        id: 'memory-06',
        src: '/assets/demo/6.webp',
        alt: 'Aarohi and Siddharth — Where It All Started 06',
        aspectRatio: '3 / 2',
        sizeType: 'landscape',
        focalPoint: '50% 35%',
      },
    ],
  },
  /* Demonstration schedule — dates subject to confirmation */
  celebrations: {
    heading: 'The Road to Forever',
    supportingHeading: 'Our Wedding Celebrations',
    introLine: 'Every ritual, a beautiful beginning.',
    events: [
      {
        id: 'sakharpuda',
        category: 'pre-wedding',
        englishTitle: 'Sakharpuda',
        marathiTitle: 'साखरपुडा',
        date: '12 FEB 2027 · FRIDAY',
        day: 'Day 01',
        startTime: '5:00 PM',
        venue: 'Menavali Wada Courtyard, Wai',
        description: 'A sweet beginning to our forever.',
        photoSrc: '/assets/celebrations/event-01.jpg',
        focalPoint: '50% 40%',
        illustration: 'sakharpuda',
        accentColor: '#B86B77',
        dressCode: 'Traditional Silk / Pastel Ethnic',
        visible: true,
      },
      {
        id: 'halad',
        category: 'pre-wedding',
        englishTitle: 'Halad',
        marathiTitle: 'हळद',
        date: '13 FEB 2027 · SATURDAY',
        day: 'Day 02',
        startTime: '10:00 AM',
        venue: 'Riverside Steps, Menavali',
        description: 'A little sunshine, a lot of love.',
        photoSrc: '/assets/celebrations/event-02.jpg',
        focalPoint: '50% 35%',
        illustration: 'halad',
        accentColor: '#D49B27',
        dressCode: 'Yellows & Marigold',
        visible: true,
      },
      {
        id: 'mehendi',
        category: 'pre-wedding',
        englishTitle: 'Mehendi',
        marathiTitle: 'मेहंदी',
        date: '13 FEB 2027 · SATURDAY',
        day: 'Day 02',
        startTime: '3:00 PM',
        venue: 'Veranda & Garden, Wai',
        description: 'Love, written in henna.',
        photoSrc: '/assets/celebrations/event-03.jpg',
        focalPoint: '50% 40%',
        illustration: 'mehendi',
        accentColor: '#4F7054',
        dressCode: 'Sage & Emerald',
        visible: true,
      },
      {
        id: 'sangeet',
        category: 'pre-wedding',
        englishTitle: 'Sangeet',
        marathiTitle: 'संगीत',
        date: '13 FEB 2027 · SATURDAY',
        day: 'Day 02',
        startTime: '7:00 PM',
        venue: 'Heritage Lawns, Wai',
        description: 'An evening of rhythm, laughter and togetherness.',
        photoSrc: '/assets/celebrations/event-04.jpg',
        focalPoint: '50% 35%',
        illustration: 'sangeet',
        accentColor: '#7A425E',
        dressCode: 'Festive Evening',
        visible: true,
      },
      {
        id: 'devak',
        category: 'pre-wedding',
        englishTitle: 'Devak',
        marathiTitle: 'देवक',
        date: '14 FEB 2027 · SUNDAY',
        day: 'Day 03',
        startTime: '8:00 AM',
        venue: 'Wada Sanctum, Menavali',
        description: 'Seeking blessings for our beautiful beginning.',
        photoSrc: '/assets/celebrations/event-05.jpg',
        focalPoint: '50% 40%',
        illustration: 'devak',
        accentColor: '#C3A064',
        dressCode: 'Traditional Maharashtrian',
        visible: true,
      },
      {
        id: 'shubh-vivah',
        category: 'wedding',
        englishTitle: 'Shubh Vivah',
        marathiTitle: 'शुभविवाह',
        date: '14 FEB 2027 · SUNDAY',
        day: 'Day 03',
        startTime: '11:30 AM',
        venue: 'Grand Mandap, Menavali Wada',
        description: 'Two hearts, one sacred promise.',
        photoSrc: '/assets/celebrations/event-06.jpg',
        focalPoint: '50% 35%',
        illustration: 'vivah',
        accentColor: '#681E2D',
        dressCode: 'Paithani & Traditional Silk',
        visible: true,
        isMainCeremony: true,
      },
      {
        id: 'grihapravesh',
        category: 'post-wedding',
        englishTitle: 'Grihapravesh',
        marathiTitle: 'गृहप्रवेश',
        date: '14 FEB 2027 · SUNDAY',
        day: 'Day 03',
        startTime: '3:00 PM',
        venue: 'Family Residence, Wai',
        description: 'Our first steps into a new life.',
        photoSrc: '/assets/celebrations/event-08.jpg',
        focalPoint: '50% 40%',
        illustration: 'grihapravesh',
        accentColor: '#234637',
        dressCode: 'Traditional',
        visible: true,
      },
      {
        id: 'reception',
        category: 'post-wedding',
        englishTitle: 'Reception',
        marathiTitle: 'स्वागत समारंभ',
        date: '14 FEB 2027 · SUNDAY',
        day: 'Day 03',
        startTime: '7:30 PM',
        venue: 'Grand Courtyard, Wai',
        description: 'Celebrating forever with everyone we love.',
        photoSrc: '/assets/celebrations/event-07.jpg',
        focalPoint: '50% 40%',
        illustration: 'reception',
        accentColor: '#B89B72',
        dressCode: 'Formal / Indo-Western',
        visible: true,
      },
    ],
  },
  media: {
    continuousVideoSrc: '/assets/videos/opening-continuous.mp4',
    posterSrc: '/assets/images/scene-01.png',
    backgroundAudioSrc: '/assets/audio/background-music.mp3',
    scenes: [
      {
        id: 'arrival',
        label: 'Sahyadri & Riverside Wada',
        imageSrc: '/assets/images/scene-01.png',
        mobileFocalPoint: '50% 45%',
        progressRange: [0, 0.25],
      },
      {
        id: 'approach',
        label: 'Decorated Riverside Steps',
        imageSrc: '/assets/images/scene-02.png',
        mobileFocalPoint: '52% 48%',
        progressRange: [0.25, 0.5],
      },
      {
        id: 'entrance',
        label: 'Wooden Entrance & Veranda',
        imageSrc: '/assets/images/scene-03.png',
        mobileFocalPoint: '50% 50%',
        progressRange: [0.5, 0.75],
      },
      {
        id: 'reveal',
        label: 'Grand Courtyard & Mandap',
        imageSrc: '/assets/images/scene-04.png',
        mobileFocalPoint: '50% 42%',
        progressRange: [0.75, 1],
      },
    ],
  },
  scroll: {
    openingHeightVh: 450,
  },
  countdown: {
    weddingIso: '2027-02-14T11:30:00+05:30',
    dateLabel: '14 FEBRUARY 2027',
    timeLabel: '11:30 AM',
    ceremonyLabel: 'SHUBH VIVAH',
    venueDisplay: 'Dhepe Wada, Girivan, Mulshi, Pune',
    countdownWindowDays: 90,
    demoNotice: 'Demonstration date — subject to confirmation',
  },
  /* Demonstration family details — subject to confirmation */
  families: {
    brideFamily: {
      titleEn: "The Bride's Family",
      titleMr: 'वधू परिवार',
      surname: 'Deshmukh Family (Demo)',
      motherName: 'Smt. Vasudha Deshmukh',
      fatherName: 'Shri. Arvind Deshmukh',
      photoSrc: '/assets/demo/7.webp',
    },
    groomFamily: {
      titleEn: "The Groom's Family",
      titleMr: 'वर परिवार',
      surname: 'Kulkarni Family (Demo)',
      motherName: 'Smt. Madhuri Kulkarni',
      fatherName: 'Shri. Rajesh Kulkarni',
      photoSrc: '/assets/demo/8.webp',
    },
  },
  rsvp: {
    endpointUrl: '',
    venuePhotoSrc: '/assets/demo/10.webp',
    venueAddress: 'Dhepe Wada, Girivan, Mulshi, Pune (Demo Venue)',
    mapUrl: '',
  },
};
