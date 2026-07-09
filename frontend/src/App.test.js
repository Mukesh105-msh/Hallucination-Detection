import { render, screen } from '@testing-library/react';
import App from './App';

test('renders MedGuard AI', () => {
  render(<App />);
  const heading = screen.getByText(/MedGuard AI/i);
  expect(heading).toBeInTheDocument();
});
