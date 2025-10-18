import React from 'react';
import styled from 'styled-components';
import { FieldError } from 'react-hook-form';

interface InputFieldProps {
  label: string;
  name: string;
  type?: string;
  register: any;
  required?: boolean;
  error?: FieldError;
  disabled?: boolean;
  maxLength?: number;
  min?: number | string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const InputWrapper = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: 16px;
`;

const Label = styled.label`
  margin-bottom: 4px;
  font-weight: bold;
`;

const Input = styled.input<{ hasError?: boolean }>`
  padding: 8px;
  border: 1px solid ${props => (props.hasError ? 'red' : '#ccc')};
  border-radius: 4px;
  font-size: 16px;
  
  &:disabled {
    background-color: #f5f5f5;
    color: #999;
    cursor: not-allowed;
  }
`;

const ErrorMessage = styled.span`
  color: red;
  font-size: 12px;
  margin-top: 4px;
`;

const InputField: React.FC<InputFieldProps> = ({
  label,
  name,
  type = 'text',
  register,
  required,
  error,
  disabled,
  maxLength,
  min,
  onChange
}) => {
  const registerOptions: any = {
    required: required ? 'Campo obrigatório' : false,
  };

  // Adiciona validação de mínimo para números
  if (type === 'number' && min !== undefined) {
    registerOptions.min = {
      value: min,
      message: `Valor mínimo: ${min}`
    };
    registerOptions.valueAsNumber = true; // Converte para número
  }

  // Adiciona onChange personalizado se fornecido
  if (onChange) {
    registerOptions.onChange = onChange;
  }

  return (
    <InputWrapper>
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        type={type}
        disabled={disabled}
        maxLength={maxLength}
        min={min}
        hasError={!!error}
        {...register(name, registerOptions)}
      />
      {error && <ErrorMessage>{error.message || 'Campo obrigatório'}</ErrorMessage>}
    </InputWrapper>
  );
};

export default InputField;