import { useReducer, useCallback } from 'react';
import { HealthCheckupEventDetailDTO } from '../../../models/HealthCheckupEventModel';


type HealthCheckupEventModalState =
  | { type: 'closed' }
  | { type: 'view'; healthCheckupEvent: HealthCheckupEventDetailDTO }
  | { type: 'create' }
  | { type: 'edit'; healthCheckupEvent: HealthCheckupEventDetailDTO }
  | { type: 'delete'; healthCheckupEventId: string };

type Action =
  | { type: 'OPEN_VIEW'; healthCheckupEvent: HealthCheckupEventDetailDTO }
  | { type: 'OPEN_CREATE' }
  | { type: 'OPEN_EDIT'; healthCheckupEvent: HealthCheckupEventDetailDTO }
  | { type: 'OPEN_DELETE'; healthCheckupEventId: string }
  | { type: 'CLOSE' };

// Reducer function to manage the state of vaccine event modals
function modalReducer(_state: HealthCheckupEventModalState, action: Action): HealthCheckupEventModalState {
  switch (action.type) {
    case 'OPEN_VIEW':
      return { type: 'view', healthCheckupEvent: action.healthCheckupEvent };
    case 'OPEN_CREATE':
      return { type: 'create' };
    case 'OPEN_EDIT':
      return { type: 'edit', healthCheckupEvent: action.healthCheckupEvent };
    case 'OPEN_DELETE':
      return { type: 'delete', healthCheckupEventId: action.healthCheckupEventId };
    case 'CLOSE':
      return { type: 'closed' };
  }
}

export function useHealthCheckupEventModals() {
  const [state, dispatch] = useReducer(modalReducer, { type: 'closed' });

  return {
    state,
    openView: useCallback((healthCheckupEvent: HealthCheckupEventDetailDTO) => dispatch({ type: 'OPEN_VIEW', healthCheckupEvent }), []),
    openCreate: useCallback(() => dispatch({ type: 'OPEN_CREATE' }), []),
    openEdit: useCallback((healthCheckupEvent: HealthCheckupEventDetailDTO) => dispatch({ type: 'OPEN_EDIT', healthCheckupEvent }), []),
    openDelete: useCallback((healthCheckupEventId: string) => dispatch({ type: 'OPEN_DELETE', healthCheckupEventId }), []),
    close: useCallback(() => dispatch({ type: 'CLOSE' }), []),
  };
}