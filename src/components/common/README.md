# Common Components

This directory contains reusable UI components that are used across the application.

## StyledDatePicker

A modern, styled date picker component that provides a consistent look and feel across the application.

### Features

- Modern styling with icon overlay
- Placeholder text support
- Min/max date validation
- Disabled state support
- Responsive design
- Calendar icon integration
- Formatted date display when selected

### Usage

```tsx
import StyledDatePicker from './common/StyledDatePicker';

// Basic usage
<StyledDatePicker
  value={dateValue}
  onChange={setDateValue}
  placeholder="Select a date"
/>

// With constraints
<StyledDatePicker
  value={dateValue}
  onChange={setDateValue}
  placeholder="Select deadline"
  min="2024-01-01"
  max="2024-12-31"
  required
/>
```

### Props

- `value`: string - The current date value (YYYY-MM-DD format)
- `onChange`: (value: string) => void - Callback when date changes
- `placeholder`: string - Placeholder text when no date selected
- `min`: string - Minimum allowed date
- `max`: string - Maximum allowed date
- `className`: string - Additional CSS classes
- `required`: boolean - Whether the field is required
- `disabled`: boolean - Whether the field is disabled

### Styling

The component uses Tailwind CSS classes and follows the app's design system with:
- Neutral color palette
- Consistent border radius and spacing
- Focus states and hover effects
- Icon integration with Lucide React
