using HealthNest_BusinessLogic.Interface;
using HealthNest_BusinessLogic.SignalRHubs;
using HealthNest_BusinessLogic.Utility;
using HealthNest_DAO.DTOModels;
using HealthNest_DAO.Entities;
using HealthNest_DAO.Enums;
using HealthNest_DAO.Interfaces;
using HealthNest_DAO.Utilities;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Distributed;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using static Microsoft.EntityFrameworkCore.DbLoggerCategory;

namespace HealthNest_BusinessLogic.Core
{
	public class HealthCheckupEventService : IHealthCheckupEventService
	{
		private readonly IUnitOfWork _unitOfWork;
		private readonly IHubContext<MyHub> _hubContext;
		private readonly IGenericRepository<Healthcheckupevent> _healthCheckupRepository;

		public HealthCheckupEventService(IUnitOfWork unitOfWork, IHubContext<MyHub> hubContext)
		{
			_unitOfWork = unitOfWork;
			_hubContext = hubContext;
			_healthCheckupRepository = _unitOfWork.GetRepository<Healthcheckupevent>(); 
		}

		public async Task<PagingModel<ViewHealthCheckupEventDTO>> GetAllHealthCheckupEvent(HealthCheckupEventQuery request)
		{
			
			IQueryable<Healthcheckupevent> query =  _healthCheckupRepository.GetQueryable();


			if (!string.IsNullOrEmpty(request.Status))
			{
				query = query.Where(s => s.Status == request.Status);
			}

			query = request.SortByLatestDateOccurred ? query.OrderByDescending(s => s.DateOccurred) : query.OrderBy(s => s.DateOccurred);

			int totalItems = await query.CountAsync();

			query = query.Skip((request.PageIndex - 1) * request.PageSize)
					.Take(request.PageSize);

			List<ViewHealthCheckupEventDTO> viewHealthCheckupEvents = await query.Select(i => new ViewHealthCheckupEventDTO
			{
				Id = i.Id,
				Title=i.Title,
				DateOccurred = i.DateOccurred,
				DateSignupStart = i.DateSignupStart,
				DateSignupEnd = i.DateSignupEnd,
				Status = i.Status
			}).ToListAsync();



			var pagedResult = PagingExtension.ToPagingModel(viewHealthCheckupEvents, totalCount: totalItems, pageIndex: request.PageIndex, request.PageSize);


			return pagedResult;
		}

		
		public async Task<HealthCheckupEventDetailDTO> GetHealthCheckupEventById (string healthCheckupEventId)
		{
			var healthcheckupevent = await _healthCheckupRepository
				.GetQueryable()
				.Include(i => i.CreatedByNavigation)
				.FirstOrDefaultAsync(i => i.Id == healthCheckupEventId);

			if (healthcheckupevent == null)
			{
				throw new NotFoundException("Health Checkup Event", healthCheckupEventId);
			}

			return new HealthCheckupEventDetailDTO
			{
				Id = healthcheckupevent.Id,
				Title= healthcheckupevent.Title,
				DateSignupEnd=healthcheckupevent.DateSignupEnd,
				DateSignupStart=healthcheckupevent.DateSignupStart,
				CreatedBy=healthcheckupevent.CreatedBy,
				DateOccurred = healthcheckupevent.DateOccurred,
				Status = healthcheckupevent.Status,
				Content = healthcheckupevent.Content,
				ShortDescription = healthcheckupevent.ShortDescription,
			};
		}

		public async Task<string> CreateHealthCheckupAsync(
			HealthCheckupEventCreateDTO dto, string createdBy)
		{

			

			var resultCreatedBy = await _unitOfWork.GetRepository<Account>().GetByIdAsync(createdBy);
			if (createdBy == null)
			{
				throw new NotFoundException("Unable to find account for creating health checkup with their Id: " + createdBy);
			}

		

			EventDateValidator.Validate(null, null, EventStatus.Pending, null,
			null, null, dto.DateSignupStart, dto.DateSignupEnd, dto.DateOccurred, DateTime.Now);

			var healthCheckupEvent = new Healthcheckupevent
			{
				Id = Guid.NewGuid().ToString(),
				Title = dto.Title,
				ShortDescription = dto.ShortDescription,
				Content = dto.Content,
				DateOccurred = dto.DateOccurred,
				DateSignupStart = dto.DateSignupStart,
				DateSignupEnd = dto.DateSignupEnd,
				Status = EventStatus.Pending.ToString(),
				CreatedBy = createdBy, // Assuming CreatedBy is a property in the create model

			};

			await _healthCheckupRepository.InsertAsync(healthCheckupEvent);
			await _unitOfWork.SaveAsync();
			return healthCheckupEvent.Id;

		}

		public async Task DeleteHealthCheckupEvent(string healthCheckupEventId)
		{

			var vaccineEvent = _healthCheckupRepository.GetById(healthCheckupEventId);
			if (vaccineEvent == null)
			{
				throw new NotFoundException("Health Checkup event", healthCheckupEventId);
			}

			bool canCancel = false;
			if (Enum.TryParse<EventStatus>(vaccineEvent.Status, out EventStatus result))
			{
				//Can only cancel if the status is Completed, Cancelled or Pending
				canCancel = result == EventStatus.Pending || result == EventStatus.Completed || result == EventStatus.Cancelled;
			}
			else
			{
				throw new BadRequestException("Unable to get event status info from vaccine event data in database");
			}

			if (!canCancel)
			{
				throw new BadRequestException("Unable to delete request that have the following status: 'Ongoing','Completed','Cancelled'");
			}

			await _healthCheckupRepository.DeleteAsync(vaccineEvent);
			await _unitOfWork.SaveAsync(); // Ensure the save operation completes
			return;

		}

		public async Task<string> UpdateHealthCheckupEvent(
			HealthCheckupEventUpdateDTO dto,string healthCheckupId)
		{


			var healthcheckupEvent = _unitOfWork.GetRepository<Healthcheckupevent>().GetById(healthCheckupId);
			if (healthcheckupEvent == null)
			{
				throw new NotFoundException("Health Checkup Event", healthCheckupId);
			}

			// Validate if the status value is suitable for update
			var newStatus = ValidateEventStatus.ParseStatus(dto.Status);
			var now = DateTime.Today;


			ValidateEventStatus.ValidateEventStatusTransition(healthcheckupEvent.Status, healthcheckupEvent.Id,
			newStatus, healthcheckupEvent.DateSignupStart, healthcheckupEvent.DateSignupEnd, DateTime.Today, healthcheckupEvent.DateOccurred);

			var changes = EventDateValidator.Validate(healthcheckupEvent.Status, healthCheckupId, newStatus, healthcheckupEvent.DateSignupStart,
			healthcheckupEvent.DateSignupEnd, healthcheckupEvent.DateOccurred, dto.DateSignupStart, dto.DateSignupEnd, dto.DateOccurred, now);



			healthcheckupEvent.Title = dto.Title;
			healthcheckupEvent.ShortDescription = dto.ShortDescription;
			healthcheckupEvent.Content = dto.Content;
			if (changes.Start) healthcheckupEvent.DateSignupStart = dto.DateSignupStart;   // only changed dates are written,
			if (changes.End) healthcheckupEvent.DateSignupEnd = dto.DateSignupEnd;       // so stored precision isn't rewritten
			if (changes.Event) healthcheckupEvent.DateOccurred = dto.DateOccurred;
			healthcheckupEvent.Status = dto.Status;

			await _healthCheckupRepository.UpdateAsync(healthcheckupEvent);
			await _unitOfWork.SaveAsync();
			return healthcheckupEvent.Id;

		}

		public async Task CancelHealthCheckupEvent(string vaccineEventId)
		{
			var vaccineEvent = _healthCheckupRepository.GetById(vaccineEventId);
			if (vaccineEvent == null)
			{
				throw new NotFoundException("Health Checkup event", vaccineEventId);
			}

			bool canCancel = false;
			if (Enum.TryParse<EventStatus>(vaccineEvent.Status, out EventStatus result))
			{
				canCancel = ValidateEventStatus.CanCancelEvent(result);
			}
			else
			{
				throw new BadRequestException("Unable to get event status info from vaccine event data in database");
			}

			if (!canCancel)
			{
				throw new BadRequestException("Unable to cancel request that have the following status: 'Ongoing','Completed','Cancelled'");
			}

			vaccineEvent.Status = EventStatus.Cancelled.ToString();
			await _healthCheckupRepository.UpdateAsync(vaccineEvent);
			await _unitOfWork.SaveAsync(); // Ensure the save operation completes
			return;
		}

		public async Task<int> CountUpcomingHealthCheckup()
		{

			return await _healthCheckupRepository.GetQueryable()
				.Where(x => x.Status == EventStatus.Upcoming.ToString())
				.CountAsync();


		}

		
	}
}
