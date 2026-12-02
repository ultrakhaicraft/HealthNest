import { useState, useCallback, useEffect } from "react";
import { useParams } from "react-router-dom";
import { ConfirmationModal } from "../../../components/ConfirmationModal";
import { Toast } from "../../../components/Notification/Toast";
import styles from "../../../CSS/MainPage.module.css";
import { VaccineCheckupEventService } from "../../../feature/API/VaccineCheckupEventService";
import { useHealthCheckupEventStudent } from "../../../feature/Hooks/HealthCheckupEventStudent/useHealthCheckupEventStudent";
import { useHealthCheckupEventStudentModals } from "../../../feature/Hooks/HealthCheckupEventStudent/useHealthCheckupEventStudentModal";
import { HealthCheckupEventDetailDTO } from "../../../models/HealthCheckupEventModel";
import { CompleteHealthcheckupRequest, HealthCheckupEventStudentQuery } from "../../../models/HealthCheckupEventStudentModel";
import { CompleteVaccinationRequest } from "../../../models/VaccineEventStudentModel";
import { HealthCheckupEventStudentManagementPanel } from "../../../components/HealthCheckupEventStudent/HealthCheckupStudentManagementPanel";
import { CompleteHealthCheckupEventStudentModal } from "../../../components/HealthCheckupEventStudent/CompleteHealthCheckupStudentModal";

const DEFAULT_FILTER: HealthCheckupEventStudentQuery = {
    pageIndex: 1,
    pageSize: 10,
    sortByDateSignUp: true,
    class: '',
    participantStatus: '',
};

const searchMode = "event";

export default function HealthCheckupEventStudentManagementPage() {
    const { eventId } = useParams<{ eventId: string }>();
    const [showFilters, setShowFilters] = useState(false);
    const [filters, setFilters] = useState<HealthCheckupEventStudentQuery>(DEFAULT_FILTER);
    const [toast, setToast] = useState({ isVisible: false, message: '', type: 'success' as 'success' | 'error' });
    const [actionLoading, setActionLoading] = useState(false);
    const [healthCheckupEventInfo, setHealthCheckupEventInfo] = useState<HealthCheckupEventDetailDTO>();

    const healthCheckupEventStudent = useHealthCheckupEventStudent(filters, searchMode, undefined, eventId);
    const modal = useHealthCheckupEventStudentModals();

    const handleShowToast = (message: string, type: 'success' | 'error') => {
        setToast({ isVisible: true, message, type });
    };

    const handleCloseToast = () => {
        setToast({ ...toast, isVisible: false });
    };

    const handleApplyFilters = (newFilters: HealthCheckupEventStudentQuery) => {
        setFilters({ ...newFilters, pageIndex: 1 }); // Reset to first page when filters change
    }

    const handlePageChange = (page: number) => {
        setFilters((prev) => ({ ...prev, pageIndex: page }));
    };

    const handleClearFilters = () => {
        setFilters(DEFAULT_FILTER);
    };

    const getById = useCallback(async (id: string): Promise<HealthCheckupEventDetailDTO> => {
        const vaccineEvent = await VaccineCheckupEventService.getById(id);
        return vaccineEvent;
    }, []);

    useEffect(() => {
        if (!eventId) return;

        let isCurrent = true;

        const loadEvent = async () => {
            try {
                const event = await getById(eventId);
                if (isCurrent) setHealthCheckupEventInfo(event);
            } catch {
                if (isCurrent) {
                    setToast({
                        isVisible: true,
                        message: "Failed to load health checkup event details.",
                        type: "error",
                    });
                }
            }
        };

        void loadEvent();

        return () => {
            isCurrent = false;
        };
    }, [eventId, getById]);

    // --- View ---
    const handleView = async (eventId: string, studentId: string) => {
        try {
            const data = await healthCheckupEventStudent.getById(eventId, studentId);
            modal.openView(data);
        } catch (err: any) {
            handleShowToast(err?.response?.data?.message || 'Failed to load health checkup Event participant details.', 'error');
        }
    };


    const handleApproveStudent = async (studentId: string, eventId: string) => {
        setActionLoading(true);
        try {
            await healthCheckupEventStudent.approveStudentForEvent(eventId, studentId);
            handleShowToast('Approve sign up successfully!', 'success');
            modal.close();
        } catch (err: any) {
            handleShowToast(err?.response?.data?.message || 'Failed to approve health checkup event sign up.', 'error');
        } finally {
            setActionLoading(false);
        }
    };


    const handleRejectStudent = async (studentId: string, eventId: string) => {
        setActionLoading(true);
        try {
            await healthCheckupEventStudent.rejectStudentFromEvent(eventId, studentId);
            handleShowToast('Reject sign up successfully!', 'success');
            modal.close();
        } catch (err: any) {
            handleShowToast(err?.response?.data?.message || 'Failed to reject health checkup event sign up.', 'error');
        } finally {
            setActionLoading(false);
        }
    };

    const handleComplete = async (studentId: string, eventId: string, payload: CompleteVaccinationRequest) => {
        setActionLoading(true);
        try {
            await healthCheckupEventStudent.CompleteStudentVaccineEvent(eventId, studentId, payload);
            handleShowToast('Check Complete for this attendant successfully!', 'success');
            modal.close();
        } catch (err: any) {
            handleShowToast(err?.response?.data?.message || 'Failed to Check Complete for this attendant.', 'error');
        } finally {
            setActionLoading(false);
        }
    };


    return (
        <>

            {healthCheckupEventInfo && (<div className={styles.eventPageContainer}>
                <HealthCheckupEventStudentManagementPanel
                    healthCheckupEventStudentData={healthCheckupEventStudent.data}
                    healthCheckupEventDetail={healthCheckupEventInfo}
                    loading={healthCheckupEventStudent.loading}
                    pagination={{
                        currentPage: filters.pageIndex || 1,
                        totalPages: healthCheckupEventStudent.totalPages,
                        totalItems: healthCheckupEventStudent.totalItems,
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
                    onApprove={(eventId: string, studentId: string) => modal.openApproveStudent(eventId, studentId)}
                    onComplete={(eventId: string, studentId: string) => modal.openCompleteStudent(eventId, studentId)}
                    onReject={(eventId: string, studentId: string) => { modal.openRejectStudent(eventId, studentId) }}
                    onRefresh={() => { void healthCheckupEventStudent.refetch(); }}

                />
            </div>
            )}



            {modal.state.type === 'approve-student' && (() => {
                const currentModal = modal.state;
                return (
                    <ConfirmationModal
                        isOpen={true}
                        onClose={modal.close}
                        onConfirm={() => handleApproveStudent(currentModal.studentId, currentModal.eventId)}
                        title="Approve Student Sign Up Health Checkup"
                        message="Are you sure you want to approve this sign up? This action cannot be undone."
                        confirmText="Approve"
                        cancelText="Cancel"
                        isLoading={actionLoading}
                        type="danger"
                    />
                );
            })()}

            {modal.state.type === 'reject-student' && (() => {
                const currentModal = modal.state;
                return (
                    <ConfirmationModal
                        isOpen={true}
                        onClose={modal.close}
                        onConfirm={() => handleRejectStudent(currentModal.studentId, currentModal.eventId)}
                        title="Reject Student Sign Up Health Checkup"
                        message="Are you sure you want to reject this sign up? This action cannot be undone."
                        confirmText="Reject"
                        cancelText="Cancel"
                        isLoading={actionLoading}
                        type="danger"
                    />
                );
            })()}

            {modal.state.type === 'complete-student' && (() => {
                const currentModal = modal.state;
                return (
                    <CompleteHealthCheckupEventStudentModal
                        isOpen={true}
                        onClose={modal.close}
                        onSubmit={(payload: CompleteHealthcheckupRequest) => handleComplete(currentModal.studentId, currentModal.eventId, payload)}
                        onError={(msg) => handleShowToast(msg, 'error')}
                    />
                )
            })()}


            <Toast
                message={toast.message}
                type={toast.type}
                isVisible={toast.isVisible}
                onClose={handleCloseToast}
            />
        </>
    );
}