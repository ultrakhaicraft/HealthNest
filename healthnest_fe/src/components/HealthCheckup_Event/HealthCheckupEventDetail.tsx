import { HealthCheckupEventDetailDTO } from "../../models/HealthCheckupEventModel";
import Modal from "../GenericModal";
import { StatusBadge } from "../StatusBadge";

interface HealthCheckupEventViewProps {
    healthCheckupEvent: HealthCheckupEventDetailDTO;
    isOpen: boolean;
    onClose: () => void;
}

export const HealthCheckupEventViewDetail: React.FC<HealthCheckupEventViewProps> = ({ healthCheckupEvent, isOpen, onClose }) => {
    if (!isOpen) return null;


    return (
        <Modal title="Health Checkup Event Detail" onClose={onClose} isBusy={false}>

            <div className="modal-group modal-row full-width">
                <p><strong>Name:</strong> {healthCheckupEvent.title}</p>
                <p><strong>ID:</strong> {healthCheckupEvent.id}</p>
                <p><strong>Created By:</strong> {healthCheckupEvent.createdBy}</p>
                <p><strong>Content:</strong></p>
                <div className="detail-value detail-description">{healthCheckupEvent.content}</div>
                <p><strong>Description:</strong></p>
                <div className="detail-value detail-description">{healthCheckupEvent.shortDescription}</div>
                <p><strong>Event Date Occur:</strong> {new Date(healthCheckupEvent.dateOccurred).toLocaleString()}</p>
                <p><strong>Sign up Period:</strong> {new Date(healthCheckupEvent.dateSignupStart ?? "").toLocaleString()} to {new Date(vaccineEvent.dateSignupEnd ?? "").toLocaleString()}</p>
                <p><strong>Status:</strong>
                    <StatusBadge status={healthCheckupEvent.status}></StatusBadge>
                </p>
                
            </div>
        </Modal>

    );
};