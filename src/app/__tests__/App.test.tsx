import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { usePreferencesStore } from '@/store/preferencesStore';
import { useSessionStore } from '@/store/sessionStore';

import App from '../App';

/**
 * Walks the sign-up flow in demo mode: welcome -> intro slides -> phone and OTP
 * -> role -> home -> worker profile. Catches screens that crash or links that
 * go nowhere.
 */
describe('App sign-up flow (demo mode)', () => {
  // Stores live for the whole file, so start every test signed out.
  beforeEach(() => {
    useSessionStore.getState().clearSession();
    usePreferencesStore.setState({
      languageCode: null,
      hasCompletedOnboarding: false,
      homeMode: 'full',
    });
  });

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

  it('asks a new worker for their profile before Home', async () => {
    await render(<App />);

    await fireEvent.press(await screen.findByText('Get started'));
    await fireEvent.press(await screen.findByText('Skip'));
    await fireEvent.changeText(
      await screen.findByLabelText('Mobile number'),
      '98290 41235',
    );
    await fireEvent.press(screen.getByText('Send OTP'));
    await fireEvent.changeText(
      await screen.findByLabelText('Enter the 6-digit code'),
      '123456',
    );

    await fireEvent.press(
      await screen.findByText('Worker / Contractor', {}, { timeout: 3000 }),
    );
    await fireEvent.press(screen.getByText('Continue as Worker / Contractor'));

    // Saving an empty form shows the errors instead of moving on.
    await fireEvent.press(await screen.findByText('Save profile', {}, { timeout: 3000 }));
    expect(await screen.findByText('Pick 1 to 5 skills')).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Full name'), 'Ramesh Kumawat');
    await fireEvent.press(screen.getByText('Mason'));
    await fireEvent.changeText(screen.getByLabelText('Daily rate'), '900');
    await fireEvent.changeText(
      screen.getByLabelText('Address'),
      'Plot 14, Kumawat Colony',
    );
    await fireEvent.changeText(screen.getByLabelText('City'), 'Jaipur');
    await fireEvent.changeText(screen.getByLabelText('Pincode'), '302012');
    await fireEvent.changeText(screen.getByLabelText('District'), 'Jaipur');
    await fireEvent.changeText(screen.getByLabelText('State'), 'Rajasthan');
    await fireEvent.press(screen.getByText('Save profile'));

    await waitFor(
      () => expect(screen.getByText(/All construction solutions/)).toBeTruthy(),
      {
        timeout: 3000,
      },
    );
  }, 20000);
});
