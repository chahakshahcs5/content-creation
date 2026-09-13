import { useState, KeyboardEvent } from 'react';
import { TextField, Chip, Box, Typography } from '@mui/material';

interface HashtagInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
  maxTags?: number;
}

export function HashtagInput({ value, onChange, maxTags = 30 }: HashtagInputProps) {
  const [inputValue, setInputValue] = useState('');

  const addTag = (tag: string) => {
    const cleanTag = tag.replace(/^#+/, '').trim();
    if (!cleanTag) return;
    if (value.includes(cleanTag)) return;
    if (value.length >= maxTags) return;
    onChange([...value, cleanTag]);
    setInputValue('');
  };

  const removeTag = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',' || e.key === ' ') {
      e.preventDefault();
      addTag(inputValue);
    } else if (e.key === 'Backspace' && !inputValue && value.length > 0) {
      removeTag(value.length - 1);
    }
  };

  return (
    <Box>
      <TextField
        fullWidth
        label="Hashtags"
        placeholder="Type and press Enter to add"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          if (inputValue) addTag(inputValue);
        }}
        helperText={`${value.length}/${maxTags} hashtags • Press Enter, comma, or space to add`}
        size="small"
      />
      {value.length > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1.5 }}>
          {value.map((tag, index) => (
            <Chip
              key={index}
              label={`#${tag}`}
              onDelete={() => removeTag(index)}
              size="small"
              color="primary"
              variant="outlined"
              sx={{ fontWeight: 500 }}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}
