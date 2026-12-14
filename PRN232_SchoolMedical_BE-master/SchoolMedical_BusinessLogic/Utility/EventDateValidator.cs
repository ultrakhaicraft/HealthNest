using HealthNest_BusinessLogic.Utility;
using HealthNest_DAO.Entities;
using HealthNest_DAO.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HealthNest_DAO.Utilities;

public readonly record struct DateChanges(bool Start, bool End, bool Event)
{
	public bool Any => Start || End || Event;
}	
public static class EventDateValidator
{

	private static readonly TimeSpan MinGap = TimeSpan.FromDays(3);

	private static DateTime Minute(DateTime d) =>
		new(d.Year, d.Month, d.Day, d.Hour, d.Minute, 0, DateTimeKind.Unspecified);

	private static bool Changed(DateTime? stored, DateTime incoming) =>
		!stored.HasValue || Minute(stored.Value) != Minute(incoming);

	/// current date == null means "create". Returns which dates changed so the caller assigns only those.
	public static DateChanges Validate(string currentStatus, string id,
		EventStatus newStatus, DateTime? currentStart, DateTime? currentEnd, DateTime? currentEventDateOccurred,
		DateTime? newStart, DateTime? newEnd, DateTime newEventDateOccurred, DateTime now)
	{
		if (newStart is not { } startRaw || newEnd is not { } endRaw)           
			throw new BadRequestException("Date Signup Start and Date Signup End are required.");

		var start = Minute(startRaw);
		var end = Minute(endRaw);
		var evt = Minute(newEventDateOccurred);

		var changes = new DateChanges(                                           
			Start: Changed(currentStart, start),
			End: Changed(currentEnd, end),
			Event: Changed(currentEventDateOccurred, evt));

		if (currentStart is not null && currentEnd is not null && currentEventDateOccurred is not null)
		{
			if (!changes.Any) return changes;                                   

			if (!Enum.TryParse<EventStatus>(currentStatus, true, out var status))
				throw new InvalidOperationException(
					$"Vaccine event {id} has an invalid status '{currentStatus}'.");

			if (newStatus != status)                                            
				throw new BadRequestException("Change either the dates or the status, not both in one request.");

			bool startEditable = status == EventStatus.Pending
				&& (currentStart is not { } oldStart || now < oldStart);
			bool endEditable = status is EventStatus.Pending or EventStatus.Signup;
			bool eventEditable = status is EventStatus.Pending or EventStatus.Signup or EventStatus.Upcoming;

			if (changes.Start && !startEditable)                                
				throw new BadRequestException(
					$"Date Signup Start can no longer be changed (event is {status}, or sign-up has already begun).");
			if (changes.End && !endEditable)
				throw new BadRequestException($"Date Signup End cannot be changed when the event is {status}.");
			if (changes.Event && !eventEditable)
				throw new BadRequestException($"Event Date cannot be changed when the event is {status}.");
		}

		if (changes.Start) EnsureFuture("Date Signup Start", start, now);       
		if (changes.End) EnsureFuture("Date Signup End", end, now);
		if (changes.Event) EnsureFuture("Event Date", evt, now);

		if (end < start + MinGap)                                               
			throw new BadRequestException(
				$"Date Signup End must be at least {MinGap.Days} days after Date Signup Start.");
		if (evt < end + MinGap)
			throw new BadRequestException(
				$"Event Date must be at least {MinGap.Days} days after Date Signup End.");

		return changes;
	}

	private static void EnsureFuture(string name, DateTime value, DateTime now)
	{
		if (value <= now)
			throw new BadRequestException($"{name} must be after the current time.");
	}
}
