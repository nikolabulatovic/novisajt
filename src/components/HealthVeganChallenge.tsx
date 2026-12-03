'use client';

import { StageId } from '@/src/contexts/NavigationContext';

import StoryStage from './ui/StoryStage';

export default function HealthVeganChallenge() {
  return <StoryStage stage={StageId.HealthVeganChallenge} />;
}
