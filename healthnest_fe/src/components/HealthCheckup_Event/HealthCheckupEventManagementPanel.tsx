import { VaccineEventQueryParams, ViewVaccineEventDTO } from "../../models/VaccineEventModel";
import styles from "../../CSS/Nurse/NurseCRUDPanel.module.css"
import { IconDelete, IconEdit, IconFilter, IconPlus, IconView } from "../IconList";
import { PaginationControls } from "../PaginationControls";
import { StatusBadge } from "../StatusBadge";
import { RefreshButton } from "../RefreshButton";
import { HealthCheckupEventQueryParams, ViewHealthCheckupEventDTO } from "../../models/HealthCheckupEventModel";
import { HealthCheckupEventFilter } from "./HealthCheckupEventFilter";


interface PaginationState {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    onPageChange: (page: number) => void;
}

interface FilterState {
    value: VaccineEventQueryParams;
    show: boolean;
    onToggle: () => void;
    onApply: (filters: HealthCheckupEventQueryParams) => void;
    onClear: () => void;
}

interface HealthCheckupEventManagementPanelProps {
    healthCheckupEventData: ViewHealthCheckupEventDTO[];
    loading: boolean;
    pagination: PaginationState;
    filterState: FilterState;
    onView: (id: string) => void;
    onEdit: (vaccineEvent: ViewVaccineEventDTO) => void;
    onDelete: (vaccineEventId: string) => void;
    onCreate: () => void;
    onRefresh: () => void;
    handleRedirectToSignUp:(eventId: string, eventInfo: ViewVaccineEventDTO) => void;
    IsAdmin: boolean;
}
// Main CRUD component for vaccines
export const HealthCheckupEventManagementPanel = ({
    healthCheckupEventData = [], loading, pagination, filterState,
    onView, onEdit, onDelete, onCreate, onRefresh, IsAdmin,handleRedirectToSignUp }:
    HealthCheckupEventManagementPanelProps) => {
    return (
        <div className={styles.crudContainer}>
            <div className={styles.crudHeader}>
                <div>
                    <h2 className={styles.crudTitle}>Health Checkup Event Management Panel</h2>
                    <p className={styles.crudSubtitle}>Manage health checkup event information</p>
                </div>
                <div className={styles.crudActions}>
                    <RefreshButton onRefresh={onRefresh} loading={loading} />

                    <button className="button button-secondary button-large" onClick={filterState.onToggle}>
                        <IconFilter />
                        {filterState.show ? 'Hide Filters' : 'Show Filters'}
                    </button>
                    {IsAdmin && (
                        <button className="button button-primary button-large" onClick={onCreate}>
                            <IconPlus />
                            Create Health Checkup Event
                        </button>
                    )}
                </div>
            </div>

            {filterState.show && (
                <HealthCheckupEventFilter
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
                            <th>ID</th>
                            <th>Title</th>
                            <th>Date Occurred</th>
                            <th>Date Signup Start</th>
                            <th>Date Signup End</th>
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
                        {healthCheckupEventData.length === 0 && !loading && (
                            <tr>
                                <td colSpan={6} className={styles.loadingBox}>
                                    No health check up event data found
                                </td>
                            </tr>
                        )}
                        {healthCheckupEventData.map(healthCheckupEvent => (
                            <tr key={healthCheckupEvent.id}>
                                <td>{healthCheckupEvent.id}</td>
                                <td>{healthCheckupEvent.title}</td>
                                <td>{new Date(healthCheckupEvent.dateOccurred).toLocaleString()}</td>
                                <td>{new Date(healthCheckupEvent.dateSignupStart ?? "").toLocaleString()}</td>
                                <td>{new Date(healthCheckupEvent.dateSignupEnd ?? "").toLocaleString()}</td>
                                <td><StatusBadge status={healthCheckupEvent.status} /></td>
                                <td>
                                    <div className={styles.actionButtons}>
                                        <button className={styles.actionButton} onClick={() => onView(healthCheckupEvent.id)} disabled={loading}>
                                            <IconView />
                                        </button>
                                        {!IsAdmin && (<>
                                            <button className='button button-secondary button-small' 
                                                    onClick={() => handleRedirectToSignUp(healthCheckupEvent.id, healthCheckupEvent)} 
                                                    disabled={loading}
                                                    >
                                                View Signups
                                            </button>
                                        </>
                                        )}
                                        {IsAdmin && (<>
                                            <button className={styles.actionButton} onClick={() => onEdit(healthCheckupEvent)} disabled={loading}>
                                                <IconEdit />
                                            </button>
                                            <button
                                                className={`${styles.actionButton} ${styles.actionDelete}`}
                                                onClick={() => onDelete(healthCheckupEvent.id)}
                                                disabled={loading}
                                            >
                                                <IconDelete />
                                            </button></>
                                        )}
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


