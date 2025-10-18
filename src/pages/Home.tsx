import React, { useState } from 'react';
import styled from 'styled-components';
import Modal from '../components/Modal';
import VisitManager from './VisitManager';
import useLocalStorage from '../hooks/useLocalStorage'; // Importe o hook

// Usar a mesma interface do VisitManager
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

// Alias para manter compatibilidade com código existente
type Visit = VisitForm;

interface VisitGroup {
  date: string;
  formattedDate: string;
  visits: Visit[];
  totalMinutes: number;
  completedMinutes: number;
  utilizationPercentage: number;
  completionPercentage: number;
}

const Container = styled.div`
  max-width: 800px;
  margin: 40px auto;
  padding: 20px;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;

const Title = styled.h1`
  font-size: 24px;
  margin: 0;
`;

const AddButton = styled.button`
  background-color: #0077ff;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 10px 20px;
  font-size: 16px;
  cursor: pointer;

  &:hover {
    background-color: #005fcc;
  }
`;

const VisitGroupContainer = styled.div`
  margin-bottom: 32px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
`;

const GroupHeader = styled.div`
  background-color: #f8f9fa;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #e0e0e0;
`;

const GroupTitle = styled.h3`
  margin: 0;
  font-size: 18px;
  color: #333;
`;

const ProgressContainer = styled.div`
  display: flex;
  gap: 20px;
  align-items: center;
`;

const ProgressInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const ProgressBarContainer = styled.div`
  width: 120px;
  height: 20px;
  background-color: #e0e0e0;
  border-radius: 10px;
  overflow: hidden;
`;

const ProgressBar = styled.div<{ percentage: number; color: string }>`
  width: ${props => props.percentage}%;
  height: 100%;
  background-color: ${props => props.color};
  transition: width 0.3s ease;
`;

const ProgressText = styled.span<{ color?: string }>`
  font-size: 12px;
  color: ${props => props.color || '#666'};
  font-weight: 500;
`;

const CloseDateButton = styled.button`
  background-color: #6c757d;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 6px 12px;
  font-size: 12px;
  cursor: pointer;
  
  &:hover {
    background-color: #5a6268;
  }
`;

const VisitList = styled.div`
  padding: 0;
`;

const VisitItem = styled.div<{ status: string }>`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
  background-color: ${props => props.status === 'concluida' ? '#f8fff9' : 'white'};
  
  &:last-child {
    border-bottom: none;
  }
`;

const VisitInfo = styled.div`
  flex: 1;
`;

const VisitMetrics = styled.div`
  display: flex;
  gap: 20px;
  margin-bottom: 12px;
  flex-wrap: wrap;
`;

const Metric = styled.div`
  display: flex;
  flex-direction: column;
`;

const MetricLabel = styled.span`
  font-size: 12px;
  color: #666;
  margin-bottom: 2px;
`;

const MetricValue = styled.span`
  font-size: 14px;
  font-weight: 600;
  color: #333;
`;

const AddressInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const AddressLine = styled.span`
  font-size: 14px;
  color: #555;
`;

const VisitActions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 140px;
`;

const StatusBadge = styled.div<{ status: string }>`
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  text-align: center;
  background-color: ${props => 
    props.status === 'concluida' ? '#d4edda' : '#fff3cd'
  };
  color: ${props => 
    props.status === 'concluida' ? '#155724' : '#856404'
  };
  border: 1px solid ${props => 
    props.status === 'concluida' ? '#c3e6cb' : '#ffeaa7'
  };
`;

const ActionButton = styled.button<{ variant?: 'primary' | 'success' }>`
  padding: 8px 12px;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  ${props => props.variant === 'primary' ? `
    background-color: #0077ff;
    color: white;
    
    &:hover {
      background-color: #005fcc;
    }
  ` : `
    background-color: #28a745;
    color: white;
    
    &:hover {
      background-color: #218838;
    }
  `}
`;

const EmptyState = styled.p`
  text-align: center;
  color: #666;
  font-style: italic;
  padding: 40px;
`;

const Home: React.FC = () => {
  const [visits, setVisits] = useLocalStorage<Visit[]>('visits', []);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVisit, setEditingVisit] = useState<Visit | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Função para calcular o tempo de uma visita
  const calculateVisitTime = (visit: Visit): number => {
    return (visit.forms * 15) + (visit.products * 5);
  };

  // Função para formatar data no formato "Ter. 28/08/2023"
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString + 'T00:00:00');
    const days = ['Dom.', 'Seg.', 'Ter.', 'Qua.', 'Qui.', 'Sex.', 'Sáb.'];
    const dayName = days[date.getDay()];
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    
    return `${dayName} ${day}/${month}/${year}`;
  };

  // Função para formatar endereço
  const formatAddress = (visit: Visit): string => {
    return `${visit.street}, ${visit.number} - ${visit.postal_code}`;
  };

  // Função para formatar localização
  const formatLocation = (visit: Visit): string => {
    return `${visit.neighborhood}, ${visit.city} - ${visit.state}`;
  };

  // Agrupar visitas por data
  const groupedVisits: VisitGroup[] = React.useMemo(() => {
    const groups: { [key: string]: Visit[] } = {};
    
    // Agrupar visitas por data
    visits.forEach(visit => {
      if (!groups[visit.date]) {
        groups[visit.date] = [];
      }
      groups[visit.date].push(visit);
    });

    // Calcular métricas para cada grupo
    return Object.keys(groups).map(date => {
      const groupVisits = groups[date];
      const totalMinutes = groupVisits.reduce((sum, visit) => sum + calculateVisitTime(visit), 0);
      const completedMinutes = groupVisits
        .filter(visit => visit.status === 'concluida')
        .reduce((sum, visit) => sum + calculateVisitTime(visit), 0);
      
      const utilizationPercentage = Math.min((totalMinutes / 480) * 100, 100);
      const completionPercentage = totalMinutes > 0 ? (completedMinutes / totalMinutes) * 100 : 0;

      return {
        date,
        formattedDate: formatDate(date),
        visits: groupVisits,
        totalMinutes,
        completedMinutes,
        utilizationPercentage,
        completionPercentage
      };
    }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [visits]);

  // Função para determinar a cor baseada no percentual de conclusão
  const getCompletionColor = (percentage: number): string => {
    if (percentage < 60) return '#dc3545'; // Vermelho
    if (percentage > 90) return '#28a745'; // Verde
    return '#0077ff'; // Azul
  };

  // Função para fechar data e realocar visitas pendentes
  const handleCloseDate = (group: VisitGroup) => {
    const pendingVisits = group.visits.filter(visit => visit.status === 'pendente');
    
    if (pendingVisits.length === 0) {
      alert('Não há visitas pendentes para realocar nesta data.');
      return;
    }

    // Ordenar visitas pendentes por tempo necessário (maior primeiro)
    const sortedPendingVisits = [...pendingVisits].sort((a, b) => 
      calculateVisitTime(b) - calculateVisitTime(a)
    );

    let currentDate = new Date(group.date);
    const realocatedVisits: Visit[] = [];

    // Realocar visitas para os próximos dias
    sortedPendingVisits.forEach(visit => {
      let dateFound = false;
      let checkDate = new Date(currentDate);
      
      while (!dateFound) {
        checkDate.setDate(checkDate.getDate() + 1);
        const nextDateStr = checkDate.toISOString().split('T')[0];
        
        // Calcular tempo já alocado na data de verificação
        const existingVisitsOnDate = visits.filter(v => v.date === nextDateStr);
        const allocatedTime = existingVisitsOnDate.reduce((sum, v) => sum + calculateVisitTime(v), 0);
        const visitTime = calculateVisitTime(visit);
        
        if (allocatedTime + visitTime <= 480) {
          // Pode alocar nesta data
          realocatedVisits.push({
            ...visit,
            date: nextDateStr
          });
          dateFound = true;
        }
      }
    });

    // Atualizar estado com as visitas realocadas
    setVisits(prev => {
      // Remover visitas pendentes da data original
      const filteredVisits = prev.filter(visit => 
        !(visit.date === group.date && visit.status === 'pendente')
      );
      
      // Adicionar visitas realocadas
      return [...filteredVisits, ...realocatedVisits];
    });

    alert(`${pendingVisits.length} visitas pendentes foram realocadas para as próximas datas.`);
  };

  // Função para abrir modal de edição
  const handleEditVisit = (visit: Visit) => {
    setEditingVisit(visit);
    setIsEditing(true);
    setModalOpen(true);
  };

  // Função para adicionar nova visita
  const handleAddVisit = (visit: Visit) => {
    // Validação adicional no backend (redundante por segurança)
    const formsTime = visit.forms * 15;
    const productsTime = visit.products * 5;
    const totalTime = formsTime + productsTime;
    
    if (totalTime > 480) {
      alert(`Erro: A visita requer ${Math.floor(totalTime/60)}h${totalTime%60}min, mas o limite é 8 horas por dia.`);
      return;
    }
    
    setVisits(prev => [...prev, visit]);
    setModalOpen(false);
    setEditingVisit(null);
    setIsEditing(false);
  };

  // Função para atualizar visita existente
  const handleUpdateVisit = (updatedVisit: Visit) => {
    setVisits(prev => prev.map(visit => 
      visit === editingVisit ? updatedVisit : visit
    ));
    setModalOpen(false);
    setEditingVisit(null);
    setIsEditing(false);
  };

  // Função para cancelar edição
  const handleCancelEdit = () => {
    setModalOpen(false);
    setEditingVisit(null);
    setIsEditing(false);
  };

  // Função para marcar visita como concluída
  const handleCompleteVisit = (visitToComplete: Visit) => {
    setVisits(prev => prev.map(visit => 
      visit === visitToComplete ? { ...visit, status: 'concluida' } : visit
    ));
  };

  // Adicione este botão no Header do Home.tsx
  const ClearButton = styled.button`
    background-color: #dc3545;
    color: white;
    border: none;
    border-radius: 6px;
    padding: 10px 20px;
    font-size: 16px;
    cursor: pointer;
    margin-left: 10px;

    &:hover {
      background-color: #c82333;
    }
  `;

  return (
    <Container>
      <Header>
        <Title>Gerenciamento de Visitas</Title>
        <AddButton onClick={() => setModalOpen(true)}>Nova Visita</AddButton>
        <ClearButton onClick={() => {
          if (window.confirm('Tem certeza que deseja limpar todos os dados?')) {
            setVisits([]);
            localStorage.removeItem('visits');
          }
        }}>
          Limpar Dados
        </ClearButton>
      </Header>

      {groupedVisits.length > 0 ? (
        groupedVisits.map(group => (
          <VisitGroupContainer key={group.date}>
            <GroupHeader>
              <GroupTitle>{group.formattedDate}</GroupTitle>
              <ProgressContainer>
                <ProgressInfo>
                  <ProgressText>Utilização: {group.utilizationPercentage.toFixed(1)}%</ProgressText>
                  <ProgressBarContainer>
                    <ProgressBar 
                      percentage={group.utilizationPercentage} 
                      color="#0077ff" 
                    />
                  </ProgressBarContainer>
                </ProgressInfo>
                
                <ProgressInfo>
                  <ProgressText color={getCompletionColor(group.completionPercentage)}>
                    Conclusão: {group.completionPercentage.toFixed(1)}%
                  </ProgressText>
                  <ProgressBarContainer>
                    <ProgressBar 
                      percentage={group.completionPercentage} 
                      color={getCompletionColor(group.completionPercentage)} 
                    />
                  </ProgressBarContainer>
                </ProgressInfo>
                
                <CloseDateButton onClick={() => handleCloseDate(group)}>
                  Fechar Data
                </CloseDateButton>
              </ProgressContainer>
            </GroupHeader>

            <VisitList>
              {group.visits.map((visit, index) => (
                <VisitItem key={index} status={visit.status}>
                  <VisitInfo>
                    <VisitMetrics>
                      <Metric>
                        <MetricLabel>Formulários</MetricLabel>
                        <MetricValue>{visit.forms}</MetricValue>
                      </Metric>
                      <Metric>
                        <MetricLabel>Produtos</MetricLabel>
                        <MetricValue>{visit.products}</MetricValue>
                      </Metric>
                      <Metric>
                        <MetricLabel>Duração Estimada</MetricLabel>
                        <MetricValue>{calculateVisitTime(visit)}min</MetricValue>
                      </Metric>
                    </VisitMetrics>
                    
                    <AddressInfo>
                      <AddressLine>{formatAddress(visit)}</AddressLine>
                      <AddressLine>{formatLocation(visit)}</AddressLine>
                    </AddressInfo>
                  </VisitInfo>

                  <VisitActions>
                    <StatusBadge status={visit.status}>
                      {visit.status === 'concluida' ? 'Concluída' : 'Pendente'}
                    </StatusBadge>
                    
                    {visit.status === 'pendente' && (
                      <>
                        <ActionButton 
                          variant="primary" 
                          onClick={() => handleEditVisit(visit)}
                        >
                          Editar Visita
                        </ActionButton>
                        <ActionButton 
                          variant="success" 
                          onClick={() => handleCompleteVisit(visit)}
                        >
                          Marcar como Concluída
                        </ActionButton>
                      </>
                    )}
                  </VisitActions>
                </VisitItem>
              ))}
            </VisitList>
          </VisitGroupContainer>
        ))
      ) : (
        <EmptyState>Nenhuma visita cadastrada ainda.</EmptyState>
      )}

      <Modal isOpen={modalOpen} onClose={handleCancelEdit}>
        <VisitManager 
          onSave={isEditing ? handleUpdateVisit : handleAddVisit}
          onCancel={handleCancelEdit}
          editData={isEditing ? editingVisit as VisitForm : undefined}
        />
      </Modal>
    </Container>
  );
};

export default Home;