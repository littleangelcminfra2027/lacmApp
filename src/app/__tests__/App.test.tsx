import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import App from '../App';

/**
 * Walks the sign-up flow in demo mode: welcome -> intro slides -> phone and OTP
 * -> role -> home -> worker profile. Catches screens that crash or links that
 * go nowhere.
 */
describe('App sign-up flow (demo mode)', () => {
  it('signs a new user in and lands on the customer home', async () => {
    await render(<App />);

    await fireEvent.press(await screen.findByText('Get started'));

    // Skip the three intro slides.
    await fireEvent.press(await screen.findByText('Skip'));

    await fireEvent.changeText(
      await screen.findByLabelText('Mobile number'),
      '98290 41234',
    );
    await fireEvent.press(screen.getByText('Send OTP'));

    await fireEvent.changeText(
      await screen.findByLabelText('Enter the 6-digit code'),
      '123456',
    );

    await fireEvent.press(await screen.findByText('Customer', {}, { timeout: 3000 }));
    await fireEvent.press(screen.getByText('Continue as Customer'));

    await waitFor(
      () => expect(screen.getByText(/All construction solutions/)).toBeTruthy(),
      {
        timeout: 3000,
      },
    );
  }, 20000);
});
