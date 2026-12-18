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
    title: "onboarding.sos.title",
    description: "onboarding.sos.description",
    icon: "Shield",
    color: "brand"
  },
  {
    title: "onboarding.tools.title",
    description: "onboarding.tools.description",
    icon: "BookOpen",
    color: "brand"
  }
];
