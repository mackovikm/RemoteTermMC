import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SettingsAboutSection } from '../components/settings/SettingsAboutSection';

describe('SettingsAboutSection', () => {
  it('shows version, keeps the original attribution and drops upstream support links', () => {
    render(<SettingsAboutSection health={null} />);

    expect(screen.getByText(/by Jack Kingsman|Jack Kingsman/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'MIT License' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /coffee|debug/i })).toBeNull();
    expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/mackovikm/RemoteTermMC'
    );
  });
});
