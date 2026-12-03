type SocialProfile = {
  icon: 'instagram' | 'youtube';
  label: string;
  href: string | null;
};

export const socialProfiles: readonly SocialProfile[] = [
  { icon: 'instagram', label: 'Instagram', href: null },
  { icon: 'youtube', label: 'YouTube', href: null },
];
