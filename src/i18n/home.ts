import type { Locale } from "./routes";
import en from "./home-en.json";
import de from "./home-de.json";
import es from "./home-es.json";
import fr from "./home-fr.json";

export interface HomeSlide {
  title: string;
  subtitle: string;
  btnText: string;
  imageAlt: string;
}

export interface HomeStat {
  target: number;
  hasPlus?: boolean;
  label: string;
}

export interface HomeService {
  title: string;
  description: string;
  items: string[];
  imageAlt: string;
  btnText: string;
}

export interface HomeCaseStudy {
  title: string;
  col1: string;
  col2: string;
}

// Rich-text fields contain trusted, build-time HTML, never runtime Markdown.
// Shared UI, SEO, video, and map copy belong to their respective dictionaries.
export interface HomeCopy {
  hero: {
    heading: string;
    galleryLabel: string;
    navigationLabel: string;
    slideLabel: string;
    pause: string;
    resume: string;
    slides: HomeSlide[];
  };
  stats: HomeStat[];
  services: HomeService[];
  cases: {
    heading: string;
    carouselLabel: string;
    previous: string;
    next: string;
    paginationLabel: string;
    slideLabel: string;
    studies: HomeCaseStudy[];
  };
  banner: {
    title: string;
    description: string;
    imageAlt: string;
  };
}

export const home: Record<Locale, HomeCopy> = { en, de, es, fr };
