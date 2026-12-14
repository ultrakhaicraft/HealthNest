import { useState } from "react";
import { HealthCheckupEventManagementPanel } from "../../../components/HealthCheckup_Event/HealthCheckupEventManagementPanel";
import { Toast } from "../../../components/Notification/Toast";
import { useHealthCheckupEvent } from "../../../feature/Hooks/HealthCheckupEvent/useHealthCheckupEvent";
import { HealthCheckupEventQueryParams } from "../../../models/HealthCheckupEventModel";
import { useNavigate } from "react-router-dom";

const DEFAULT_FILTER: HealthCheckupEventQueryParams = {
  pageIndex: 1,
  pageSize: 10,
  sortByLatestDateOccured: true,
  Status: '',
};

//Page component for managing medicine records
export default function HealthCheckupEventManagementPage() {
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<HealthCheckupEventQueryParams>(DEFAULT_FILTER);
  const [toast, setToast] = useState({ isVisible: false, message: '', type: 'success' as 'success' | 'error' });

  const healthCheckupEvent = useHealthCheckupEvent(filters);
  const navigate = useNavigate();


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



  

  const handleRedirectToSignUp = (eventId: string) => {
    //Pass some data info
    navigate(`/nurse/health-checkup-event/${eventId}/signups`)
  }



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
        onView={() => {}}
        onEdit={() => {}}
        onDelete={() => {}}
        onCreate={() => {}}
        onRefresh={() => { void healthCheckupEvent.refetch(); }}
        handleRedirectToSignUp={handleRedirectToSignUp}
        IsAdmin={false}
      />
      


      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={handleCloseToast}
      />
    </>
  );
}