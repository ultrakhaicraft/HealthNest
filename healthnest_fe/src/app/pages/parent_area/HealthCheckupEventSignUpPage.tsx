import { useState } from "react";
import { CreateVaccineEventStudentModel, UpdateNoteRequest } from "../../../models/VaccineEventStudentModel";
import { Toast } from "../../../components/Notification/Toast";
import styles from "../../../CSS/MainPage.module.css";
import { ViewVaccineEventStudentDetail } from "../../../components/VaccineEventStudent/VaccineEventStudentDetailModal";
import { VaccineEventStudentViewPanel } from "../../../components/VaccineEventStudent/VaccineEventStudentViewPanel";
import { ConfirmationModal } from "../../../components/ConfirmationModal";
import SignUpVaccineEventModal from "../../../components/VaccineEventStudent/SignUpVaccineEventStudentModal";
import UpdateSignUpVaccineEventModal from "../../../components/VaccineEventStudent/UpdateVaccineEventSignUpModal";
import { CreateHealthCheckupEventStudentModel, HealthCheckupEventStudentQuery } from "../../../models/HealthCheckupEventStudentModel";
import { useHealthCheckupEventStudent } from "../../../feature/Hooks/HealthCheckupEventStudent/useHealthCheckupEventStudent";
import { useHealthCheckupEventStudentModals } from "../../../feature/Hooks/HealthCheckupEventStudent/useHealthCheckupEventStudentModal";
import { HealthCheckupEventStudentViewPanel } from "../../../components/HealthCheckupEventStudent/HealthCheckupStudentViewPanel";
import UpdateHealthCheckupEventModal from "../../../components/HealthCheckup_Event/UpdateHealthCheckupEventModal";
import { ViewHealthCheckupEventStudentDetail } from "../../../components/HealthCheckupEventStudent/HealthCheckupStudentDetailModal";
import SignUpHealthCheckupEventModal from "../../../components/HealthCheckupEventStudent/SignUpHealthCheckupEventStudentModal";
import UpdateSignUpHealthCheckupEventModal from "../../../components/HealthCheckupEventStudent/UpdateHealthCheckupEventSignUpModal";


const DEFAULT_FILTER: HealthCheckupEventStudentQuery = {
    pageIndex: 1,
    pageSize: 10,
    sortByDateSignUp: true,
    class: '',
    participantStatus: '',
};

const searchMode = "parent";

export default function HealthCheckupEventSignUpPage() {
    const [showFilters, setShowFilters] = useState(false);
    const [filters, setFilters] = useState<HealthCheckupEventStudentQuery>(DEFAULT_FILTER);
    const [toast, setToast] = useState({ isVisible: false, message: '', type: 'success' as 'success' | 'error' });
    const [actionLoading, setActionLoading] = useState(false);

    const healthCheckupEventStudent = useHealthCheckupEventStudent(filters, searchMode, undefined, undefined);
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



    // --- View ---
    const handleView = async (eventId: string, studentId: string) => {
        try {
            const data = await healthCheckupEventStudent.getById(eventId, studentId);
            modal.openView(data);
        } catch {
            handleShowToast('Failed to load health checkup event participant details.', 'error');
        }
    };

    const handleCreateSubmit = async (payload: CreateHealthCheckupEventStudentModel, IsSignUpAgain: boolean) => {
        setActionLoading(true);
        try {
            await healthCheckupEventStudent.signUpStudentToEvent(payload,IsSignUpAgain);
            handleShowToast('Sign up health checkup event successfully!', 'success');
            modal.close();
        } catch (err: any) {
            handleShowToast(err?.response?.data?.message || 'Failed to sign up.', 'error');
        } finally {
            setActionLoading(false);
        }
    };

    

    const handleEditNote = async (eventId: string, studentId: string, payload: UpdateNoteRequest) => {
        setActionLoading(true);
        try {
            await healthCheckupEventStudent.UpdateNote(eventId, studentId, payload);
            handleShowToast('Update Sign up health checkup event successfully!', 'success');
            modal.close();
        } catch (err: any) {
            handleShowToast(err?.response?.data?.message || 'Failed to update sign up.', 'error');
        } finally {
            setActionLoading(false);
        }
    };


    const handleCancel = async (studentId: string, eventId: string) => {
        setActionLoading(true);
        try {
            await healthCheckupEventStudent.cancelSignup(eventId, studentId);
            handleShowToast('Cancel sign up successfully!', 'success');
            modal.close();
        } catch {
            handleShowToast('Failed to Cancel health checkup event sign up.', 'error');
        } finally {
            setActionLoading(false);
        }
    };

    return (<>

        <div className={styles.eventPageContainer}>
            <HealthCheckupEventStudentViewPanel
                healthCheckupEventStudentData={healthCheckupEventStudent.data}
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
                onCancel={(eventId: string, studentId: string) => modal.openCancelSignUp(eventId, studentId)}
                onEdit={(eventId: string, studentId: string) => modal.openUpdateNote(eventId, studentId)}
                onSignUp={modal.openSignup}
                onSignUpAgain={modal.openReSignup}
                onRefresh={() => { void healthCheckupEventStudent.refetch(); }}

            />
        </div>
        {modal.state.type === 'view' && (
            <ViewHealthCheckupEventStudentDetail
                healthCheckupEventParticipant={modal.state.healthCheckupSignUp}
                isOpen={true}
                onClose={modal.close}
            />
        )}

        {modal.state.type === 'cancel-sign-up' && (() => {
            const currentModal = modal.state;
            return (
                <ConfirmationModal
                    isOpen={true}
                    onClose={modal.close}
                    onConfirm={() => handleCancel(currentModal.studentId, currentModal.eventId)}
                    title="Cancel your Student Sign Up Vaccine"
                    message="Are you sure you want to cancel this sign up? This action cannot be undone."
                    confirmText="Yes"
                    cancelText="No"
                    isLoading={actionLoading}
                    type="danger"
                />
            );
        })()}

        {modal.state.type === 'sign-up' && (() => {
            return (
                <SignUpHealthCheckupEventModal
                    isOpen={true}
                    onClose={modal.close}
                    onSubmit={handleCreateSubmit}
                    IsSignUpAgain={false}
                />
            )
        })()}

        {modal.state.type === 're-sign-up' && (() => {
            const currentModal = modal.state;
            return (
                <SignUpHealthCheckupEventModal
                    isOpen={true}
                    onClose={modal.close}
                    onSubmit={handleCreateSubmit}
                    passedEventId={currentModal.eventId}
                    passedStudentId={currentModal.studentId}
                    IsSignUpAgain={true}
                />
            )
        })()}

        {modal.state.type === 'update-note' && (() => {
            const currentModal = modal.state;
            const HealthCheckupEventSignUpIDPair = {
                studentId: currentModal.studentId,
                healthCheckupEventId: currentModal.eventId
            }
            return (
                <UpdateSignUpHealthCheckupEventModal
                    data={HealthCheckupEventSignUpIDPair}
                    isOpen={true}
                    onClose={modal.close}
                    onSubmit={handleEditNote}

                />
            )
        })()}

        <Toast
            message={toast.message}
            type={toast.type}
            isVisible={toast.isVisible}
            onClose={handleCloseToast}
        />
    </>)

}
