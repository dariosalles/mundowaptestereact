import React from 'react';
import styled from 'styled-components';
import { FieldError } from 'react-hook-form';

interface SelectFieldProps {
  label: string;
  name: string;
  options: { value: string; label: string }[];
  register: any;
  required?: boolean;
  error?: FieldError;
  disabled?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}

const SelectWrapper = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: 16px;
`;

const Label = styled.label`
  margin-bottom: 4px;
  font-weight: bold;
`;

const Select = styled.select<{ hasError?: boolean }>`
  padding: 8px;
  border: 1px solid ${props => (props.hasError ? 'red' : '#ccc')};
  border-radius: 4px;
  font-size: 16px;
`;

const ErrorMessage = styled.span`
  color: red;
  font-size: 12px;
  margin-top: 4px;
`;

const SelectField: React.FC<SelectFieldProps> = ({
  label,
  name,
  options,
  register,
  required,
  error,
  disabled,
  onChange
}) => (
  <SelectWrapper>
    <Label htmlFor={name}>{label}</Label>
    <Select
      id={name}
      disabled={disabled}
      hasError={!!error}
      {...register(name, {
        required,
        onChange // permite comportamento customizado igual InputField
      })}
    >
      <option value="">Selecione...</option>
      {options.map(opt => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </Select>
    {error && <ErrorMessage>{error.message || 'Campo obrigatório'}</ErrorMessage>}
  </SelectWrapper>
);

export default SelectField;
