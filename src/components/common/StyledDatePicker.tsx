import React from 'react';
import DatePicker from 'react-datepicker';
import { Calendar } from 'lucide-react';

interface StyledDatePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  min?: string;
  max?: string;
  className?: string;
  required?: boolean;
  disabled?: boolean;
}

const StyledDatePicker: React.FC<StyledDatePickerProps> = ({
  value,
  onChange,
  placeholder = "Select date...",
  min,
  max,
  className = "",
  required = false,
  disabled = false,
}) => {
  // Convert string value to Date object
  const selectedDate = value ? new Date(value) : null;
  
  // Convert min/max strings to Date objects
  const minDate = min ? new Date(min) : undefined;
  const maxDate = max ? new Date(max) : undefined;

  const handleDateChange = (date: Date | null) => {
    if (date) {
      // Convert back to YYYY-MM-DD string format
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      onChange(`${year}-${month}-${day}`);
    } else {
      onChange('');
    }
  };

  return (
    <div className={`relative ${className}`}>
      <DatePicker
        selected={selectedDate}
        onChange={handleDateChange}
        minDate={minDate}
        maxDate={maxDate}
        disabled={disabled}
        placeholderText={placeholder}
        dateFormat="MMM dd, yyyy"
        className={`
          input-field w-full pr-10
          ${disabled ? 'bg-neutral-100 cursor-not-allowed' : 'bg-white hover:bg-neutral-50'}
          border border-neutral-300 rounded-lg px-3 py-2.5
          focus:border-primary-500 focus:ring-2 focus:ring-primary-200 focus:ring-opacity-50
          text-neutral-900 text-sm font-medium
          transition-all duration-200
          min-h-[42px]
          cursor-text
        `}
        wrapperClassName="w-full"
        popperClassName="react-datepicker-custom-popper"
        popperPlacement="bottom-start"
        showPopperArrow={false}
        autoComplete="off"
        shouldCloseOnSelect={true}
        enableTabLoop={false}
        showTimeSelect={false}
        allowSameDay={true}
        strictParsing={false}
        isClearable={false}
        calendarStartDay={1}
        fixedHeight={false}
        showMonthDropdown={false}
        showYearDropdown={false}
        dropdownMode="scroll"
        withPortal={false}
        portalId="datepicker-portal"
      />
      
      {/* Custom Calendar Icon */}
      <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
        <Calendar 
          size={16} 
          className={`${
            disabled ? 'text-neutral-400' : 'text-neutral-500'
          } transition-colors`} 
        />
      </div>
    </div>
  );
};

export default StyledDatePicker;
