export interface OnboardingStep {
  title: string;
  description: string;
  icon: string;
  color: string;
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    title: "onboarding.welcome.title",
    description: "onboarding.welcome.description",
    icon: "Heart",
    color: "brand"
  },
  {
    title: "onboarding.journal.title",
    description: "onboarding.journal.description",
    icon: "BookOpen",
    color: "brand"
  },
  {
    title: "onboarding.triggers.title",
    description: "onboarding.triggers.description",
    icon: "MapPin",
    color: "brand"
  },
  {
    title: "onboarding.anchors.title",
    description: "onboarding.anchors.description",
    icon: "Music",
    color: "brand"
  },
  {
    title: "onboarding.community.title",
    description: "onboarding.community.description",
    icon: "Trophy",
    color: "brand"
  }
];
