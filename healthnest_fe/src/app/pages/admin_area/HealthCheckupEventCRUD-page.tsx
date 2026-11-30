import { useState } from "react";
import { ConfirmationModal } from "../../../components/ConfirmationModal";
import CreateHealthCheckupEventModal from "../../../components/HealthCheckup_Event/CreateHealthCheckupEventModal";
import { HealthCheckupEventViewDetail } from "../../../components/HealthCheckup_Event/HealthCheckupEventDetail";
import { HealthCheckupEventManagementPanel } from "../../../components/HealthCheckup_Event/HealthCheckupEventManagementPanel";
import UpdateHealthCheckupEventModal from "../../../components/HealthCheckup_Event/UpdateHealthCheckupEventModal";
import { Toast } from "../../../components/Notification/Toast";
import { useHealthCheckupEvent } from "../../../feature/Hooks/HealthCheckupEvent/useHealthCheckupEvent";
import { useHealthCheckupEventModals } from "../../../feature/Hooks/HealthCheckupEvent/useHealthCheckupEventModal";
import { HealthCheckupEventCreateDTO, HealthCheckupEventQueryParams, HealthCheckupEventUpdateDTO } from "../../../models/HealthCheckupEventModel";

const DEFAULT_FILTER: HealthCheckupEventQueryParams = {
  pageIndex: 1,
  pageSize: 10,
  sortByLatestDateOccured: true,
  Status: '',
};

//Page component for managing health checkup event information, including viewing, creating, updating, and deleting events. It also provides filtering and pagination functionalities.
export default function HealthCheckupEventCRUDPage() {
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<HealthCheckupEventQueryParams>(DEFAULT_FILTER);
  const [toast, setToast] = useState({ isVisible: false, message: '', type: 'success' as 'success' | 'error' });
  const [actionLoading, setActionLoading] = useState(false);

  const healthCheckupEvent = useHealthCheckupEvent(filters);
  const modal = useHealthCheckupEventModals();

  const handleShowToast = (message: string, type: 'success' | 'error') => {
    setToast({ isVisible: true, message, type });
  };

  const handleCloseToast = () => {
    setToast({ ...toast, isVisible: false });
  };

  const handleApplyFilters = (newFilters: HealthCheckupEventQueryParams) => {
    setFilters({ ...newFilters, pageIndex: 1 }); // Reset to first page when filters change
  }

  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, pageIndex: page }));
  };

  const handleClearFilters = () => {
    setFilters(DEFAULT_FILTER);
  };



  // --- View ---
  const handleView = async (id: string) => {
    try {
      const result = await healthCheckupEvent.getById(id);
      modal.openView(result);
    } catch {
      handleShowToast('Failed to load health checkup event details.', 'error');
    }
  };

  // --- Edit ---
  const handleEdit = async (id: string) => {
    try {
      const result = await healthCheckupEvent.getById(id);
      modal.openEdit(result);
    } catch {
      handleShowToast('Failed to load health checkup event for editing.', 'error');
    }
  };

  const handleUpdateSubmit = async (id: string, payload: HealthCheckupEventUpdateDTO) => {
    setActionLoading(true);
    try {
      await healthCheckupEvent.update(id, payload);
      handleShowToast('Health checkup event updated successfully!', 'success');
      modal.close();
    } catch (err: any) {
      handleShowToast(err?.response?.data?.message || 'Failed to update health checkup event.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // --- Create ---
  const handleCreateSubmit = async (payload: HealthCheckupEventCreateDTO) => {
    setActionLoading(true);
    try {
      await healthCheckupEvent.create(payload);
      handleShowToast('health checkup event created successfully!', 'success');
      modal.close();
    } catch (err: any) {
      handleShowToast(err?.response?.data?.message || 'Failed to health checkup vaccine event.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // --- Delete ---
  const handleDeleteConfirm = async (vaccineEventId: string) => {
    setActionLoading(true);
    try {
      await healthCheckupEvent.remove(vaccineEventId);
      handleShowToast('Health checkup event deleted successfully!', 'success');
      modal.close();
    } catch {
      handleShowToast('Failed to delete health checkup event.', 'error');
    } finally {
      setActionLoading(false);
    }
  };


  return (
    <>
      <HealthCheckupEventManagementPanel
        healthCheckupEventData={healthCheckupEvent.data}
        loading={healthCheckupEvent.loading}
        pagination={{
          currentPage: filters.pageIndex || 1,
          totalPages: healthCheckupEvent.totalPages,
          totalItems: healthCheckupEvent.totalItems,
          onPageChange: handlePageChange,
        }}
        filterState={{
          value: filters,
          show: showFilters,
          onToggle: () => setShowFilters((s) => !s),
          onApply: handleApplyFilters,
          onClear: handleClearFilters,
        }}
        onView={handleView}
        onEdit={(vaccineEvent) => handleEdit(vaccineEvent.id)}
        onDelete={(vaccineEventId) => modal.openDelete(vaccineEventId)}
        onCreate={modal.openCreate}
        onRefresh={()=> {void healthCheckupEvent.refetch();}}
        handleRedirectToSignUp={() => { }}
        IsAdmin={true}
      />
      {modal.state.type === 'view' && (
        <HealthCheckupEventViewDetail
          healthCheckupEvent={modal.state.healthCheckupEvent}
          isOpen={true}
          onClose={modal.close}
        />
      )}
      {modal.state.type === 'create' && (
        <CreateHealthCheckupEventModal
          isOpen={true}
          onClose={modal.close}
          onSubmit={handleCreateSubmit}
          onError={(msg) => handleShowToast(msg, 'error')}
        />
      )}

      {modal.state.type === 'edit' && (
        <UpdateHealthCheckupEventModal
          isOpen={true}
          healthCheckupEvent={modal.state.healthCheckupEvent}
          onClose={modal.close}
          onSubmit={handleUpdateSubmit}
          onError={(msg) => handleShowToast(msg, 'error')}
        />
      )}

      {modal.state.type === 'delete' && (
        <ConfirmationModal
          isOpen={true}
          onClose={modal.close}
          onConfirm={() => handleDeleteConfirm(modal.state.type === 'delete' ? modal.state.healthCheckupEventId : '')}
          title="Delete Vaccine Event"
          message={`Are you sure you want to delete this vaccine event ? This action cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          isLoading={actionLoading}
          type="danger"
        />
      )}

      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={handleCloseToast}
      />
    </>
  );
}
