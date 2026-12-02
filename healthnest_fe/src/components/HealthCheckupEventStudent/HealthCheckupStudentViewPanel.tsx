import { HealthCheckupEventQueryParams } from "../../models/HealthCheckupEventModel";
import { HealthCheckupEventStudentQuery, ViewHealthCheckupEventStudentModel } from "../../models/HealthCheckupEventStudentModel";
import styles from "../../CSS/Nurse/NurseCRUDPanel.module.css"
import { HealthCheckupEventStudentFilter } from "./HealthCheckupEventFilter";
import { IconFilter, IconPlus, IconView } from "../IconList";
import { PaginationControls } from "../PaginationControls";
import { RefreshButton } from "../RefreshButton";
import { StatusBadge } from "../StatusBadge";


interface PaginationState {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    onPageChange: (page: number) => void;
}

interface FilterState {
    value: HealthCheckupEventStudentQuery;
    show: boolean;
    onToggle: () => void;
    onApply: (filters: HealthCheckupEventStudentQuery) => void;
    onClear: () => void;

}

interface HealthCheckupEventStudentManagementPanelProps {
    healthCheckupEventStudentData: ViewHealthCheckupEventStudentModel[];
    loading: boolean;
    pagination: PaginationState;
    filterState: FilterState;
    onView: (eventId: string, studentId: string) => void;
    onSignUp: () => void;
    onSignUpAgain: (eventId: string, studentId: string) => void;
    onRefresh: () => void;
    onEdit: (eventId: string, studentId: string) => void;
    onCancel: (eventId: string, studentId: string) => void;
}


export const HealthCheckupEventStudentViewPanel = ({
    healthCheckupEventStudentData = [], loading, pagination, filterState,
    onView, onSignUp, onRefresh, onEdit, onCancel, onSignUpAgain }:
    HealthCheckupEventStudentManagementPanelProps) => {

    const convertToRowKey = (studentId: string, eventId: string): string => {
        const RowKey: string = `${eventId}:${studentId}`;
        return RowKey;
    };




    return (
        <div className={styles.crudContainer}>
            <div className={styles.crudHeader}>
                <div>
                    <h2 className={styles.crudTitle}>Health Checkup Event Sign Up Panel</h2>
                    <p className={styles.crudSubtitle}>See available event and have your children sign up</p>
                </div>
                <div className={styles.crudActions}>
                    <RefreshButton onRefresh={onRefresh} loading={loading} />

                    <button className="button button-secondary button-large" onClick={filterState.onToggle}>
                        <IconFilter />
                        {filterState.show ? 'Hide Filters' : 'Show Filters'}
                    </button>
                    <button className="button button-primary button-large" onClick={onSignUp}>
                        <IconPlus />
                        Click here to Sign up
                    </button>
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
                                    Loading health check up event data...
                                </td>
                            </tr>
                        )}
                        {healthCheckupEventStudentData.length === 0 && !loading && (
                            <tr>
                                <td colSpan={6} className={styles.loadingBox}>
                                    No health check up event participant data found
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

                                    <div className={styles.actionButtons}>
                                        <button className={styles.actionButton} onClick={() => onView(participant.healthCheckupEventId, participant.studentId)} disabled={loading}>
                                            <IconView />
                                        </button>
                                        {participant.status=='Pending' &&(<>
                                            <button className="button button-secondary button-small" onClick={() => onEdit(participant.healthCheckupEventId, participant.studentId)} disabled={loading}>
                                                Update
                                            </button>
                                            <button className="button button-secondary button-small" onClick={() => onCancel(participant.healthCheckupEventId, participant.studentId)} disabled={loading}>
                                                Cancel
                                            </button>
                                        </>)}

                                        {participant.status=='Cancelled' &&(<>                                 
                                            <button className="button button-secondary button-small" onClick={() => onSignUpAgain(participant.healthCheckupEventId, participant.studentId)} disabled={loading}>
                                                Sign Up Again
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
