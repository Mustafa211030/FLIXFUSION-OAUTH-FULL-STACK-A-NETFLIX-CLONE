import { describe, test, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import EmptyState from '../EmptyState.jsx';

describe('EmptyState', () => {
  test('renders the title and message', () => {
    render(<EmptyState title="No results" message="Try a different search." />);
    expect(screen.getByText('No results')).toBeInTheDocument();
    expect(screen.getByText('Try a different search.')).toBeInTheDocument();
  });

  test('does not render an action button when none is provided', () => {
    render(<EmptyState title="Empty" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  test('calls onAction when the action button is clicked', () => {
    const onAction = vi.fn();
    render(<EmptyState title="Empty list" actionLabel="Browse" onAction={onAction} />);

    fireEvent.click(screen.getByRole('button', { name: 'Browse' }));

    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
