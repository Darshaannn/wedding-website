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
    bride: 'Shivya Pasricha',
    groom: 'Pranav Luthra',
    monogram: 'S & P',
  },
  identity: {
    theme: 'The Wedding of Shivya & Pranav',
    marathiTitle: '',
    introLine: 'Every beautiful journey begins somewhere.',
    familiesLine: 'Together with their families',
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
        alt: 'Shivya and Pranav — Where It All Started 01',
        aspectRatio: '3 / 2',
        sizeType: 'landscape',
        focalPoint: '50% 35%',
      },
      {
        id: 'memory-02',
        src: '/assets/demo/2.webp',
        alt: 'Shivya and Pranav — Where It All Started 02',
        aspectRatio: '1 / 1',
        sizeType: 'square',
        focalPoint: '50% 30%',
      },
      {
        id: 'memory-03',
        src: '/assets/demo/3.webp',
        alt: 'Shivya and Pranav — Where It All Started 03',
        aspectRatio: '4 / 3',
        sizeType: 'landscape',
        focalPoint: '50% 35%',
      },
      {
        id: 'memory-04',
        src: '/assets/demo/4.webp',
        alt: 'Shivya and Pranav — Where It All Started 04',
        aspectRatio: '1 / 1',
        sizeType: 'square',
        focalPoint: '50% 30%',
      },
      {
        id: 'memory-05',
        src: '/assets/demo/5.webp',
        alt: 'Shivya and Pranav — Where It All Started 05',
        aspectRatio: '3 / 2',
        sizeType: 'landscape',
        focalPoint: '50% 35%',
      },
      {
        id: 'memory-06',
        src: '/assets/demo/6.webp',
        alt: 'Shivya and Pranav — Where It All Started 06',
        aspectRatio: '3 / 2',
        sizeType: 'landscape',
        focalPoint: '50% 35%',
      },
    ],
  },
  celebrations: {
    heading: 'The Wedding Celebrations',
    supportingHeading: 'Shivya Pasricha & Pranav Luthra',
    introLine: 'Two hearts, one sacred promise.',
    events: [
      {
        id: 'haldi',
        category: 'pre-wedding',
        englishTitle: 'Haldi Ceremony',
        marathiTitle: '',
        date: '27 FEBRUARY 2027 · SATURDAY',
        day: 'Day 01',
        startTime: '11:00 AM',
        endTime: '',
        venue: 'The Hills Kasauli, Kasauli',
        description: 'Turmeric ceremony to bless the couple with radiance and joy.',
        photoSrc: '/assets/demo/1.webp',
        focalPoint: '50% 40%',
        illustration: 'halad',
        accentColor: '#D49B27',
        dressCode: 'Yellows & Marigold',
        visible: true,
      },
      {
        id: 'engagement-night',
        category: 'pre-wedding',
        englishTitle: 'Engagement Night',
        marathiTitle: '',
        date: '27 FEBRUARY 2027 · SATURDAY',
        day: 'Day 01',
        startTime: '',
        endTime: '',
        venue: 'The Hills Kasauli, Kasauli',
        description: 'An intimate celebration of their engagement with families and friends.',
        photoSrc: '/assets/demo/2.webp',
        focalPoint: '50% 35%',
        illustration: 'sangeet',
        accentColor: '#7A425E',
        dressCode: '',
        visible: true,
      },
      {
        id: 'wedding-ceremony',
        category: 'wedding',
        englishTitle: 'Wedding Ceremony',
        marathiTitle: '',
        date: '28 FEBRUARY 2027 · SUNDAY',
        day: 'Day 02',
        startTime: '',
        endTime: '',
        venue: 'The Hills Kasauli, Kasauli',
        description: 'The sacred union of Shivya Pasricha and Pranav Luthra.',
        photoSrc: '/assets/demo/3.webp',
        focalPoint: '50% 35%',
        illustration: 'vivah',
        accentColor: '#681E2D',
        dressCode: 'Formal / Traditional',
        visible: true,
        isMainCeremony: true,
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
    weddingIso: '2027-02-28T11:30:00+05:30',
    dateLabel: '28 FEBRUARY 2027',
    timeLabel: '11:30 AM',
    ceremonyLabel: 'WEDDING CEREMONY',
    venueDisplay: 'The Hills Kasauli, Kasauli',
    countdownWindowDays: 90,
    demoNotice: 'Wedding date provisionally set to 2027 — confirm year with client',
  },
  families: {
    brideFamily: {
      titleEn: "Shivya's Family",
      titleMr: '',
      surname: 'Pasricha Family',
      motherName: 'Mrs. Gauri Pasricha',
      fatherName: 'Gaurav Pasricha',
      photoSrc: '/assets/demo/7.webp',
    },
    groomFamily: {
      titleEn: "Pranav's Family",
      titleMr: '',
      surname: 'Luthra Family',
      motherName: 'Mrs. Reeta Luthra',
      fatherName: 'Mr. Pradeep Luthra',
      photoSrc: '/assets/demo/8.webp',
    },
  },
  rsvp: {
    endpointUrl: '',
    venuePhotoSrc: '/assets/demo/10.webp',
    venueAddress: 'The Hills Kasauli, Kasauli',
    mapUrl: 'https://maps.google.com/?q=The+Hills+Kasauli,+Kasauli',
  },
};