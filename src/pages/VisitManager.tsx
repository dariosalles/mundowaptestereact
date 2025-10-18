import React, { useState, useEffect } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import styled from 'styled-components';
import InputField from '../components/InputField';
import SelectField from '../components/SelectField';

interface VisitForm {
  date: string;
  status: string;
  forms: number;
  products: number;
  postal_code: string;
  city: string;
  state: string;
  street: string;
  neighborhood: string;
  number: string;
}

interface VisitManagerProps {
  onSave: (data: VisitForm) => void;
  onCancel: () => void;
  editData?: VisitForm | null; // ← Aceita null também
}

const Container = styled.div`
  padding: 10px;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 20px;
`;

const SubmitButton = styled.button<{ disabled?: boolean }>`
  flex: 1;
  padding: 12px 20px;
  font-size: 16px;
  border: none;
  border-radius: 6px;
  background-color: ${props => props.disabled ? '#ccc' : '#0077ff'};
  color: white;
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  
  &:hover {
    background-color: ${props => props.disabled ? '#ccc' : '#005fcc'};
  }
`;

const CancelButton = styled.button`
  flex: 1;
  padding: 12px 20px;
  font-size: 16px;
  border: 1px solid #0077ff;
  border-radius: 6px;
  background-color: white;
  color: #0077ff;
  cursor: pointer;
  
  &:hover {
    background-color: #f5f5f5;
  }
`;

const LoadingMessage = styled.div`
  text-align: center;
  color: #0077ff;
  font-weight: 500;
  margin: 8px 0;
`;

const ErrorMessage = styled.div`
  color: red;
  font-size: 14px;
  margin: 4px 0 12px 0;
  text-align: center;
`;

const TimeInfo = styled.div<{ isError?: boolean }>`
  font-size: 14px;
  margin: 8px 0;
  padding: 8px;
  border-radius: 4px;
  background-color: ${props => props.isError ? '#ffe6e6' : '#e6f7ff'};
  color: ${props => props.isError ? '#d00' : '#0077ff'};
  border: 1px solid ${props => props.isError ? '#ffcccc' : '#b3e0ff'};
`;

const VisitManager: React.FC<VisitManagerProps> = ({ onSave, onCancel, editData }) => {
  const { 
    register, 
    handleSubmit, 
    reset, 
    setValue, 
    watch, 
    formState: { errors, isValid, isDirty } 
  } = useForm<VisitForm>({ 
    mode: 'onChange'
  });
  
  const [loadingCep, setLoadingCep] = useState(false);
  const [manualAddress, setManualAddress] = useState(false);
  const [cepError, setCepError] = useState('');
  const [timeError, setTimeError] = useState('');

  // Watch dos campos que afetam o cálculo de tempo
  const formsValue = watch('forms');
  const productsValue = watch('products');
  const dateValue = watch('date');

  // Preencher formulário quando estiver editando
  useEffect(() => {
    if (editData) {
      Object.keys(editData).forEach(key => {
        setValue(key as keyof VisitForm, editData[key as keyof VisitForm]);
      });
    }
  }, [editData, setValue]);

  const formatCep = (value: string) => {
    const digits = value.replace(/\D/g, '');
    if (digits.length <= 5) return digits;
    return digits.slice(0,5) + '-' + digits.slice(5,8);
  }

  // Função para calcular o tempo total necessário
  const calculateTotalTime = (forms: number, products: number): number => {
    const formsTime = (forms || 0) * 15; // 15 minutos por formulário
    const productsTime = (products || 0) * 5; // 5 minutos por produto
    return formsTime + productsTime;
  };

  // Função para formatar minutos em horas e minutos
  const formatTime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins} minutos`;
    if (mins === 0) return `${hours} horas`;
    return `${hours}h ${mins}min`;
  };

  // Validação do tempo sempre que forms ou products mudarem
  React.useEffect(() => {
    const forms = Number(formsValue) || 0;
    const products = Number(productsValue) || 0;
    
    const totalTime = calculateTotalTime(forms, products);
    
    if (totalTime > 480) { // 8 horas = 480 minutos
      setTimeError(`Tempo total necessário: ${formatTime(totalTime)} - excede o limite de 8 horas por dia`);
    } else {
      setTimeError('');
    }
  }, [formsValue, productsValue]);

  const handleCepChange = async (cep: string) => {
    const onlyNumbers = cep.replace(/\D/g, '');
    setValue('postal_code', formatCep(onlyNumbers));

    // Limpa endereço toda vez que alterar o CEP
    setValue('city', '');
    setValue('state', '');
    setValue('street', '');
    setValue('neighborhood', '');
    setCepError('');
    setManualAddress(false);

    if (onlyNumbers.length === 8) {
      setLoadingCep(true);

      try {
        const response = await fetch(`https://viacep.com.br/ws/${onlyNumbers}/json/`);
        const data = await response.json();

        if (!data.erro) {
          setValue('city', data.localidade || '');
          setValue('state', data.uf || '');
          setValue('street', data.logradouro || '');
          setValue('neighborhood', data.bairro || '');
          setManualAddress(!data.logradouro || !data.bairro);
        } else {
          setCepError('CEP não encontrado');
          setManualAddress(true);
        }
      } catch (error) {
        console.error('Erro ao buscar CEP:', error);
        setCepError('Erro ao buscar CEP, tente novamente');
        setManualAddress(true);
      } finally {
        setLoadingCep(false);
      }
    } else {
      setManualAddress(true);
    }
  };

  const onSubmit: SubmitHandler<VisitForm> = (data) => {
    // Validação final do tempo
    const totalTime = calculateTotalTime(data.forms, data.products);
    
    if (totalTime > 480) {
      alert(`Não é possível salvar: tempo total necessário (${formatTime(totalTime)}) excede o limite de 8 horas por dia`);
      return;
    }

    onSave(data);
    reset();
    setCepError('');
    setTimeError('');
  };

  const handleCancel = () => {
    reset();
    setCepError('');
    setTimeError('');
    onCancel();
  };

  // Calcula o tempo atual para exibir na interface
  const currentForms = Number(formsValue) || 0;
  const currentProducts = Number(productsValue) || 0;
  const currentTotalTime = calculateTotalTime(currentForms, currentProducts);
  const hasTimeError = currentTotalTime > 480;

  // Verifica se o formulário é válido (incluindo a validação de tempo)
  const isFormValid = isValid && isDirty && !hasTimeError;

  return (
    <Container>
      <form onSubmit={handleSubmit(onSubmit)}>
        <InputField 
          label="Data da visita" 
          name="date" 
          type="date" 
          register={register} 
          required 
          error={errors.date}
        />

        <SelectField
          label="Status"
          name="status"
          register={register}
          required
          error={errors.status}
          options={[
            { value: 'pendente', label: 'Pendente' },
            { value: 'concluida', label: 'Concluída' },
          ]}
        />

        <InputField 
          label="Qtd. de formulários" 
          name="forms" 
          type="number" 
          register={register} 
          required 
          error={errors.forms}
          min="0"
        />
                
        <InputField 
          label="Qtd. de produtos" 
          name="products" 
          type="number" 
          register={register} 
          required 
          error={errors.products}
          min="0"
        />

        {/* Exibição do tempo calculado */}
        {(currentForms > 0 || currentProducts > 0) && (
          <TimeInfo isError={hasTimeError}>
            <strong>Tempo necessário:</strong> {formatTime(currentTotalTime)}
            <br />
            <small>
              Cálculo: {currentForms} formulários × 15min + {currentProducts} produtos × 5min
              {hasTimeError && " ❌ Excede limite de 8 horas"}
            </small>
          </TimeInfo>
        )}

        <InputField
          label="CEP"
          name="postal_code"
          register={register}
          required
          error={errors.postal_code}
          maxLength={9}
          onChange={(e) => handleCepChange(e.target.value)}
        />

        {loadingCep && <LoadingMessage>🔎 Buscando CEP...</LoadingMessage>}
        {cepError && <ErrorMessage>{cepError}</ErrorMessage>}

        <InputField 
          label="Cidade" 
          name="city" 
          register={register} 
          required 
          error={errors.city} 
          disabled={loadingCep} 
        />

        <SelectField
          label="UF"
          name="state"
          register={register}
          required
          error={errors.state}
          disabled={loadingCep}
          options={[
            { value: 'SP', label: 'SP' },
            { value: 'RJ', label: 'RJ' },
            { value: 'MG', label: 'MG' },
            { value: 'ES', label: 'ES' },
          ]}
        />

        <InputField
          label="Logradouro"
          name="street"
          register={register}
          required
          error={errors.street}
          disabled={loadingCep || !manualAddress}
        />

        <InputField
          label="Bairro"
          name="neighborhood"
          register={register}
          required
          error={errors.neighborhood}
          disabled={loadingCep || !manualAddress}
        />

        <InputField 
          label="Número" 
          name="number" 
          register={register} 
          required 
          error={errors.number} 
        />

        <ButtonGroup>
          <CancelButton type="button" onClick={handleCancel}>
            Cancelar
          </CancelButton>
          <SubmitButton type="submit" disabled={!isFormValid}>
            {editData ? 'Atualizar' : 'Concluir'}
          </SubmitButton>
        </ButtonGroup>
      </form>
    </Container>
  );
};

export default VisitManager;