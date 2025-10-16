import React, { useState, useRef, useEffect, KeyboardEvent } from 'react';

interface Option {
  value: string;
  label: string;
}

interface HkTagsProps {
  options?: Option[];
  defaultValue?: Option[];
  placeholder?: string;
  onChange?: (values: Option[]) => void;
  onCreateOption?: (inputValue: string) => Option;
}

const HkTags: React.FC<HkTagsProps> = ({ 
  options = [], 
  defaultValue = [], 
  placeholder = "Add tags...", 
  onChange,
  onCreateOption
}) => {
  const [selectedOptions, setSelectedOptions] = useState<Option[]>(defaultValue);
  const [inputValue, setInputValue] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Filter options based on input
  const filteredOptions = options.filter(option => 
    option.label.toLowerCase().includes(inputValue.toLowerCase()) &&
    !selectedOptions.some(selected => selected.value === option.value)
  );

  // Handle clicking outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setFocusedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
    setIsOpen(true);
    setFocusedIndex(-1);
  };

  // Handle key events
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      e.preventDefault();
      handleCreateOption(inputValue.trim());
    } else if (e.key === 'Backspace' && inputValue === '' && selectedOptions.length > 0) {
      // Remove last tag when backspace is pressed on empty input
      const newOptions = [...selectedOptions];
      newOptions.pop();
      setSelectedOptions(newOptions);
      if (onChange) onChange(newOptions);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex(prev => 
        prev < filteredOptions.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex(prev => 
        prev > 0 ? prev - 1 : filteredOptions.length - 1
      );
    } else if (e.key === 'Enter' && focusedIndex >= 0) {
      e.preventDefault();
      handleSelectOption(filteredOptions[focusedIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setFocusedIndex(-1);
    }
  };

  // Handle selecting an option
  const handleSelectOption = (option: Option) => {
    if (!selectedOptions.some(selected => selected.value === option.value)) {
      const newOptions = [...selectedOptions, option];
      setSelectedOptions(newOptions);
      if (onChange) onChange(newOptions);
    }
    setInputValue('');
    setIsOpen(false);
    setFocusedIndex(-1);
    inputRef.current?.focus();
  };

  // Handle creating a new option
  const handleCreateOption = (value: string) => {
    let newOption: Option;
    
    if (onCreateOption) {
      newOption = onCreateOption(value);
    } else {
      newOption = { value: value.toLowerCase().replace(/\s+/g, '-'), label: value };
    }
    
    if (!selectedOptions.some(selected => selected.value === newOption.value)) {
      const newOptions = [...selectedOptions, newOption];
      setSelectedOptions(newOptions);
      if (onChange) onChange(newOptions);
    }
    
    setInputValue('');
    setIsOpen(false);
    setFocusedIndex(-1);
    inputRef.current?.focus();
  };

  // Handle removing a tag
  const handleRemoveTag = (optionToRemove: Option, e: React.MouseEvent) => {
    e.stopPropagation();
    const newOptions = selectedOptions.filter(option => option.value !== optionToRemove.value);
    setSelectedOptions(newOptions);
    if (onChange) onChange(newOptions);
  };

  // Focus the input when container is clicked
  const handleContainerClick = () => {
    inputRef.current?.focus();
  };

  return (
    <div 
      ref={containerRef}
      className="hk-tags-container"
      onClick={handleContainerClick}
    >
      {/* Render selected tags */}
      {selectedOptions.map((option) => (
        <div
          key={option.value}
          className="hk-tag"
        >
          <span>{option.label}</span>
          <button
            type="button"
            onClick={(e) => handleRemoveTag(option, e)}
            className="hk-tag-remove-btn"
          >
            ×
          </button>
        </div>
      ))}

      {/* Input field */}
      <div className="hk-tags-input-wrapper">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsOpen(true)}
          placeholder={selectedOptions.length === 0 ? placeholder : ''}
          className="hk-tags-input"
        />
      </div>

      {/* Dropdown menu */}
      {isOpen && (filteredOptions.length > 0 || inputValue.trim()) && (
        <div
          className="hk-tags-dropdown"
        >
          {/* Show filtered options */}
          {filteredOptions.map((option, index) => (
            <div
              key={option.value}
              className={`hk-tags-option ${focusedIndex === index ? 'focused' : ''}`}
              onClick={() => handleSelectOption(option)}
              onMouseEnter={() => setFocusedIndex(index)}
            >
              {option.label}
            </div>
          ))}

          {/* Show create option if input has value */}
          {inputValue.trim() && !options.some(opt => opt.label === inputValue.trim()) && (
            <div
              className={`hk-tags-create-option ${focusedIndex === filteredOptions.length ? 'focused' : ''}`}
              onClick={() => handleCreateOption(inputValue.trim())}
              onMouseEnter={() => setFocusedIndex(filteredOptions.length)}
            >
              Create "{inputValue.trim()}"
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default HkTags;
