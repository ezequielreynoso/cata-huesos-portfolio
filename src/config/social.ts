export type SocialIcon = 'instagram' | 'artstation' | 'behance' | 'vimeo' | 'linkedin';

interface SocialProfile {
  icon: SocialIcon;
  label: string;
  href: string | null;
}

export const socialProfiles: readonly SocialProfile[] = [
  { icon: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/catahuesos/' },
  { icon: 'artstation', label: 'ArtStation', href: 'https://www.artstation.com/catahuesos' },
  { icon: 'behance', label: 'Behance', href: 'https://www.behance.net/catahuesos' },
  { icon: 'vimeo', label: 'Vimeo', href: 'https://vimeo.com/catahuesos' },
  { icon: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/catalinalorente/' },
];

export const contactEmail: string | null = 'catahuesos@gmail.com';
export const showUnconfiguredInProduction = false;
