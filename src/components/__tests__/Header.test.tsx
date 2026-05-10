import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Header } from '../Header';

describe('Header', () => {
  it('should display title', () => {
    render(<Header />);
    expect(screen.getByText('PixPuz')).toBeInTheDocument();
  });

  it('should display elapsed time', () => {
    render(<Header elapsedMs={65000} />);
    expect(screen.getByText('01:05')).toBeInTheDocument();
  });

  it('should display difficulty label', () => {
    render(<Header difficulty="normal" elapsedMs={0} />);
    expect(screen.getByText('普通 4×4')).toBeInTheDocument();
  });

  it('should display peeks remaining', () => {
    render(<Header difficulty="easy" elapsedMs={0} peeksRemaining={3} />);
    expect(screen.getByText('3')).toBeInTheDocument();
  });
});
