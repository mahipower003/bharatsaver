'use client';

import React from 'react';
import { YesBankPopClubBanner } from '@/components/campaigns/YesBankPopClubBanner';

export interface InlineLeadBannerProps {
  calculatorName?: string;
  title?: string;
  subtitle?: string;
  ctaText?: string;
}

export function InlineLeadBanner(_props: InlineLeadBannerProps) {
  return <YesBankPopClubBanner layout="full" slotId="calculator_inline_widget" />;
}
