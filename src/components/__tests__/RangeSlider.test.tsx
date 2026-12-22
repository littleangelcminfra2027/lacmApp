import { fireEvent, render, screen } from '@testing-library/react-native';

import { RangeSlider, type RangeValue } from '../RangeSlider';

async function renderSlider(value: RangeValue, onChange: (value: RangeValue) => void) {
  await render(
    <RangeSlider
      bounds={{ min: 300, max: 2000 }}
      step={50}
      value={value}
      onChange={onChange}
      formatValue={amount => `₹${amount}`}
      minLabel="Lowest"
      maxLabel="Highest"
    />,
  );
}

const swipe = async (label: string, actionName: 'increment' | 'decrement') =>
  await fireEvent(screen.getByLabelText(label), 'accessibilityAction', {
    nativeEvent: { actionName },
  });

describe('RangeSlider', () => {
  it('moves a thumb by one step', async () => {
    const onChange = jest.fn();
    await renderSlider({ min: 600, max: 1200 }, onChange);
    await swipe('Lowest', 'increment');
    expect(onChange).toHaveBeenLastCalledWith({ min: 650, max: 1200 });
    await swipe('Highest', 'decrement');
    expect(onChange).toHaveBeenLastCalledWith({ min: 600, max: 1150 });
  });

  it('keeps thumbs inside the bounds and apart from each other', async () => {
    const onChange = jest.fn();
    await renderSlider({ min: 300, max: 300 }, onChange);
    await swipe('Lowest', 'decrement');
    expect(onChange).toHaveBeenLastCalledWith({ min: 300, max: 300 });
    await swipe('Lowest', 'increment');
    expect(onChange).toHaveBeenLastCalledWith({ min: 300, max: 300 });
  });
});
