import { ViewHealthCheckupEventStudentDetailModel } from "../../models/HealthCheckupEventStudentModel";
import Modal from "../GenericModal";
import { StatusBadge } from "../StatusBadge";

interface ViewHealthCheckupEventStudentDetailProps {
    healthCheckupEventParticipant: ViewHealthCheckupEventStudentDetailModel;
    isOpen: boolean;
    onClose: () => void;
}

//TODO: Update the view health checkup event detail to include a list of student that have signed up for the event, and their status (signed up, attended, etc.)
export const ViewHealthCheckupEventStudentDetail: React.FC<ViewHealthCheckupEventStudentDetailProps> = ({ healthCheckupEventParticipant, isOpen, onClose }) => {
    if (!isOpen) return null;


    return (
        <Modal title="Health Checkup Event Participant Detail" onClose={onClose} isBusy={false}>

            <div className="modal-group modal-row full-width">
                <p><strong>Health Checkup Event ID:</strong> {healthCheckupEventParticipant.healthCheckupEventId}</p>
                <p><strong>Student Name:</strong> {healthCheckupEventParticipant.studentName}</p>
                <p><strong>Student Id:</strong> {healthCheckupEventParticipant.studentId}</p>
                <p><strong>Parent Id:</strong> {healthCheckupEventParticipant.registeredByParent}</p>

                <p><strong>Reviewed By:</strong> {healthCheckupEventParticipant.checkedByName}</p>
                <p><strong>Reviewed By Id:</strong> {healthCheckupEventParticipant.checkedBy}</p>


                <p><strong>Sign up Date:</strong> {new Date(healthCheckupEventParticipant.signupDate).toLocaleString()}</p>
                <p><strong>Update At:</strong> {new Date(healthCheckupEventParticipant.updatedAt).toLocaleString()}</p>

                <p><strong>Status:</strong>
                    <StatusBadge status={healthCheckupEventParticipant.status ?? ""}></StatusBadge>
                </p>

                <p><strong>Note from Parent:</strong></p>
                <div className="detail-value detail-description">{healthCheckupEventParticipant.note}</div>
                <p><strong>Result Summary:</strong></p>
                <div className="detail-value detail-description">{healthCheckupEventParticipant.resultSummary}</div>

            </div>
        </Modal>

    );
};