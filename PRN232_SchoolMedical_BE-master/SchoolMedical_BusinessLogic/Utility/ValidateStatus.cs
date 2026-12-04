using HealthNest_DAO.Entities;
using HealthNest_DAO.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HealthNest_BusinessLogic.Utility;

public static class ValidateEventStatus
{
	public static bool CanCancelEvent(EventStatus status)
	{
		switch (status)
		{
			case EventStatus.Pending: return true;
			case EventStatus.Signup: return true;
			case EventStatus.Upcoming: return true;
			case EventStatus.Ongoing: return false;
			case EventStatus.Completed: return false;
			case EventStatus.Cancelled: return false;
			default: return false;
		}
	}

	private static  IReadOnlyDictionary<EventStatus, EventStatus[]> AllowedTransitions =
	new Dictionary<EventStatus, EventStatus[]>
	{
		[EventStatus.Pending] = new[] { EventStatus.Signup, EventStatus.Cancelled },
		[EventStatus.Signup] = new[] { EventStatus.Upcoming, EventStatus.Cancelled },
		[EventStatus.Upcoming] = new[] { EventStatus.Ongoing, EventStatus.Cancelled },
		[EventStatus.Ongoing] = new[] { EventStatus.Completed },
		[EventStatus.Completed] = Array.Empty<EventStatus>(),
		[EventStatus.Cancelled] = Array.Empty<EventStatus>(),
	};

	public static EventStatus ParseStatus(string? value)
	{
		if (!Enum.TryParse<EventStatus>(value, ignoreCase: true, out var status)
			|| !Enum.IsDefined(status))
			throw new BadRequestException($"Invalid status '{value}'.");
		return status;
	}

	
	public static void ValidateEventStatusTransition(string inputStatus, string id,
		EventStatus newStatus, DateTime? DateSignupStart, DateTime? DateSignupEnd, DateTime now, DateTime? CurrentDateOccurred)
	{
		

		if (!Enum.TryParse<EventStatus>(inputStatus, ignoreCase: true, out var currentStatus))
			throw new InvalidOperationException(
				$"Event {id} has an invalid status '{inputStatus}'.");

		//Return early if same Status
		if (currentStatus == newStatus)
		{
			return;
		}

		//Check if we can change the status by order
		var allowed = AllowedTransitions[currentStatus].Contains(newStatus);
		if (!allowed)
			throw new BadRequestException($"Cannot change status from {currentStatus} to {newStatus}.");

		if (currentStatus == EventStatus.Pending && newStatus == EventStatus.Signup)
		{

			if (!DateSignupStart.HasValue|| !DateSignupEnd.HasValue)
				throw new BadRequestException(
					"Sign-up start and end dates must be set before opening sign-up.");

			if (now < DateSignupStart.Value || now > DateSignupEnd.Value)
				throw new BadRequestException(
					$"Sign-up can only open between {DateSignupStart.Value:g} and {DateSignupEnd.Value:g}.");
		}

		if (currentStatus == EventStatus.Signup
			&& newStatus == EventStatus.Upcoming
			&& DateSignupEnd.HasValue)
		{
			Console.WriteLine($">>> SignUp -> Upcoming check: now <= end is {now <= DateSignupEnd.Value}");
			if (now <= DateSignupEnd.Value)
				throw new BadRequestException(
					$"Sign-up is still open until {DateSignupEnd.Value:g}. The event cannot move to Upcoming before then.");
		}

		// Upcoming -> Ongoing: only once the event time has arrived
		if (currentStatus == EventStatus.Upcoming
			&& newStatus == EventStatus.Ongoing
			&& now < CurrentDateOccurred)
		{
			throw new BadRequestException(
				$"The event starts at {CurrentDateOccurred:g}. It cannot move to Ongoing before then.");
		}

	}
}


public static class ValidateAttendantStatus
{
	private static IReadOnlyDictionary<AttentdanceStatus, AttentdanceStatus[]> AllowedTransitions =
	new Dictionary<AttentdanceStatus, AttentdanceStatus[]>
	{
		[AttentdanceStatus.Pending] = new[] { AttentdanceStatus.Approved,AttentdanceStatus.Rejected,AttentdanceStatus.Cancelled},
		[AttentdanceStatus.Approved] = new[] { AttentdanceStatus.Completed },
		[AttentdanceStatus.Completed] = Array.Empty<AttentdanceStatus>(),
		[AttentdanceStatus.Rejected] = Array.Empty<AttentdanceStatus>(),
		[AttentdanceStatus.Cancelled] = Array.Empty<AttentdanceStatus>(),
	};

	public static AttentdanceStatus ParseStatus(string? value)
	{
		if (!Enum.TryParse<AttentdanceStatus>(value, ignoreCase: true, out var status)
			|| !Enum.IsDefined(status))
			throw new BadRequestException($"Invalid status '{value}'.");
		return status;
	}

	private static string Fmt(DateTime? d) =>
	d.HasValue ? $"{d.Value:O} (Kind={d.Value.Kind})" : "NULL";
	public static void ValidateEventStatusTransition(string inputStatus, string studentId, string eventId, AttentdanceStatus newStatus, bool IsVaccineEvent)
	{
		string eventWord = IsVaccineEvent ? "vaccine" : "health checkup";

		if (!Enum.TryParse<AttentdanceStatus>(inputStatus, ignoreCase: true, out var currentStatus))
			throw new InvalidOperationException(
				$"The {eventWord} participant with event Id: {eventId} and Student Id: {studentId} has an invalid status '{inputStatus}'.");

		//Return early if same Status
		if (currentStatus == newStatus)
		{
			return;
		}

		//Check if we can change the status by order
		var allowed = AllowedTransitions[currentStatus].Contains(newStatus);
		if (!allowed)
			throw new BadRequestException($"Cannot change status from {currentStatus} to {newStatus}.");

		
	}
}
