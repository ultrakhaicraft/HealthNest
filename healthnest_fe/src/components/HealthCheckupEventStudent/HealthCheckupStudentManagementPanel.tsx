import detailStyles from '../../CSS/Nurse/VaccineEventDetailToggle.module.css';
import styles from "../../CSS/Nurse/NurseCRUDPanel.module.css"
import { FilterState, PaginationState } from '../PaginationAndFilterState';
import { HealthCheckupEventDetailDTO, ViewHealthCheckupEventDTO } from '../../models/HealthCheckupEventModel';
import { HealthCheckupEventStudentQuery, ViewHealthCheckupEventStudentModel } from '../../models/HealthCheckupEventStudentModel';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { VaccineEventDetailDTO } from '../../models/VaccineEventModel';
import { IconFilter, IconView } from '../IconList';
import { PaginationControls } from '../PaginationControls';
import { RefreshButton } from '../RefreshButton';
import { StatusBadge } from '../StatusBadge';
import { BackButton } from '../Student_Health_Record/ExtraComponentForDetail';
import { VaccineEventStudentFilter } from '../VaccineEventStudent/VaccineEventStudentFilter';
import { HealthCheckupEventStudentFilter } from './HealthCheckupEventFilter';


interface HealthCheckupEventStudentManagementPanelProps {
    healthCheckupEventStudentData: ViewHealthCheckupEventStudentModel[];
    healthCheckupEventDetail: HealthCheckupEventDetailDTO;
    loading: boolean;
    pagination: PaginationState;
    filterState: FilterState<HealthCheckupEventStudentQuery>;
    onView: (eventId: string, studentId: string) => void;
    onApprove: (eventId: string, studentId: string) => void;
    onReject: (eventId: string, studentId: string) => void;
    onComplete: (eventId: string, studentId: string) => void;
    onRefresh: () => void;
}


//So far, only nurse page can access to this component
export const HealthCheckupEventStudentManagementPanel = ({
    healthCheckupEventStudentData = [], loading, pagination, filterState,
    onView, onApprove, onReject, onComplete, onRefresh, healthCheckupEventDetail }:
    HealthCheckupEventStudentManagementPanelProps) => {
    const navigate = useNavigate();
    const [isDetailVisible, setIsDetailVisible] = useState(false);

    const convertToRowKey = (studentId: string, eventId: string): string => {
        const RowKey: string = `${eventId}:${studentId}`;
        return RowKey;
    };

    const handleBackButton = () => {
        navigate("/nurse/vaccine-event");
    }


    return (
        <div className={styles.crudContainer}>
            <div className={styles.crudHeader}>
                <BackButton onClick={handleBackButton} />
                <div>
                    <h2 className={styles.crudTitle}>Health Checkup Event Student Management Panel</h2>
                    <p className={styles.crudSubtitle}>Manage health checkup event participant related information like approve signup, reject signup or check attendance status</p>

                </div>

                <div className={styles.crudActions}>
                    <RefreshButton onRefresh={onRefresh} loading={loading} />

                    <button className="button button-secondary button-large" onClick={filterState.onToggle}>
                        <IconFilter />
                        {filterState.show ? 'Hide Filters' : 'Show Filters'}
                    </button>

                </div>
            </div>

            <div className={detailStyles.detailWrapper}>
                <button
                    type="button"
                    aria-expanded={isDetailVisible}
                    aria-controls="vaccine-event-detail"
                    className={detailStyles.toggleBtn}
                    onClick={() => setIsDetailVisible((visible) => !visible)}
                >
                    <span className={detailStyles.btnText}>Vaccine Event Detail</span>
                    <span className={detailStyles.arrow}></span>
                </button>
                <div
                    className={`${detailStyles.detailCollapse} ${isDetailVisible ? detailStyles.detailCollapseOpen : ""
                        }`}
                    aria-hidden={!isDetailVisible}
                >
                    <div className={detailStyles.detailCollapseInner}>
                        <HealthCheckupEventDetailGroup
                            healthCheckupEventDetail={healthCheckupEventDetail}
                            id="vaccine-event-detail"
                           
                        />
                    </div>
                </div>
            </div>

            {filterState.show && (
                <HealthCheckupEventStudentFilter
                    filters={filterState.value}
                    onClearFilters={filterState.onClear}
                    onApplyFilters={filterState.onApply}
                />
            )}

            <div className={styles.crudTableWrapper}>
                <div className={styles.crudTableInfo}>
                    <span>Total: {pagination.totalItems} items</span>
                    <span>Page {filterState.value.pageIndex || 1} of {pagination.totalPages}</span>
                </div>
                <table className={styles.crudTable}>
                    <thead>
                        <tr>
                            <th>Event Id</th>
                            <th>Student Id</th>
                            <th>Sign Up Date</th>
                            <th>Status </th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading && (
                            <tr>
                                <td colSpan={6} className={styles.loadingBox}>
                                    Loading health checkup event data...
                                </td>
                            </tr>
                        )}
                        {healthCheckupEventStudentData.length === 0 && !loading && (
                            <tr>
                                <td colSpan={6} className={styles.loadingBox}>
                                    No health checkup event participant data found
                                </td>
                            </tr>
                        )}
                        {healthCheckupEventStudentData.map(participant => (
                            <tr key={convertToRowKey(participant.studentId, participant.healthCheckupEventId)}>
                                <td>{participant.healthCheckupEventId}</td>
                                <td>{participant.studentId}</td>
                                <td>{new Date(participant.signupDate).toLocaleString()}</td>
                                <td><StatusBadge status={participant.status ?? ""} /></td>
                                <td>
                                    {/*Add Reject, Approve, Complete button for status update*/}
                                    {/*Logic goes like this, display Reject and Approve only if status is Pending. It will open a confirmation modal
                                    After the status is in "Approve" state, a "Complete" button will appear which will open its own modal
                                    Complete, Reject or Cancelled status state will not show additional button beside view*/}
                                    <div className={styles.actionButtons}>
                                        <button className={styles.actionButton} onClick={() => onView(participant.healthCheckupEventId, participant.studentId)} disabled={loading}>
                                            <IconView />
                                        </button>
                                        {participant.status === 'Pending' && (<>
                                            <button className={`${styles.actionButton} ${styles.actionBtnApprove}`} onClick={() => onApprove(participant.healthCheckupEventId, participant.studentId)} disabled={loading}>
                                                Approve
                                            </button>
                                            <button className={`${styles.actionButton} ${styles.actionBtnDelete}`} onClick={() => onReject(participant.healthCheckupEventId, participant.studentId)} disabled={loading}>
                                                Reject
                                            </button>
                                        </>)}

                                        {participant.status === 'Approved' && (<>
                                            <button className={`${styles.actionButton} ${styles.actionBtnApprove}`} onClick={() => onComplete(participant.healthCheckupEventId, participant.studentId)} disabled={loading}>
                                                Mark this as Complete
                                            </button>

                                        </>)}
                                    </div>
                                </td>


                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <PaginationControls
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                onPageChange={pagination.onPageChange}
            />
        </div>
    );
}

interface HealthCheckupEventDetailGroupProps {
    healthCheckupEventDetail: HealthCheckupEventDetailDTO;
    id: string;
}

export const HealthCheckupEventDetailGroup = ({ healthCheckupEventDetail, id }: HealthCheckupEventDetailGroupProps) => {

    return (
        <div id={id} className={detailStyles.detailGroup}>
            <h3 className={detailStyles.fullWidth}>{healthCheckupEventDetail.title}</h3>
            <div className={detailStyles.twoCols}>
                <p><strong>Created By:</strong> {healthCheckupEventDetail.createdBy}</p>
                <p><strong>Status:</strong>
                    <StatusBadge status={healthCheckupEventDetail.status}></StatusBadge>
                </p>
            </div>
            <div className={detailStyles.twoCols} >
                <p><strong>Event Date Occur:</strong> {new Date(healthCheckupEventDetail.dateOccurred).toLocaleString()}</p>
                <p>
                    <strong>Sign up Period:</strong>{" "}
                    {healthCheckupEventDetail.dateSignupStart
                        ? new Date(healthCheckupEventDetail.dateSignupStart).toLocaleString()
                        : "Not set"}{" "}
                    to{" "}
                    {healthCheckupEventDetail.dateSignupEnd
                        ? new Date(healthCheckupEventDetail.dateSignupEnd).toLocaleString()
                        : "Not set"}
                </p>
            </div>
            <div className={detailStyles.fullWidth}>
                <p><strong>Content:</strong></p>
                <div className="detail-value detail-description">{healthCheckupEventDetail.content}</div>
            </div>

            <div className={detailStyles.fullWidth}>
                <p><strong>Description:</strong></p>
                <div className="detail-value detail-description">{healthCheckupEventDetail.shortDescription}</div>
            </div>



        </div>
    );
}