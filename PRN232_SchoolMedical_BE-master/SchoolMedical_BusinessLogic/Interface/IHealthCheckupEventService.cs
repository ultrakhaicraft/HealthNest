using HealthNest_DAO.DTOModels;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HealthNest_BusinessLogic.Interface;

public interface  IHealthCheckupEventService
{
	Task<PagingModel<ViewHealthCheckupEventDTO>> GetAllHealthCheckupEvent(HealthCheckupEventQuery request);
	Task<string> CreateHealthCheckupAsync(HealthCheckupEventCreateDTO dto, string createdBy);
	Task DeleteHealthCheckupEvent(string healthCheckupEventId);
	Task<string> UpdateHealthCheckupEvent(HealthCheckupEventUpdateDTO dto, string healthCheckupId);
	Task<HealthCheckupEventDetailDTO> GetHealthCheckupEventById(string healthCheckupEventId);
	Task<int> CountUpcomingHealthCheckup();
	Task CancelHealthCheckupEvent(string vaccineEventId);

}
