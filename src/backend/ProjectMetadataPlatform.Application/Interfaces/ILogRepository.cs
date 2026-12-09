using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using ProjectMetadataPlatform.Application.Logs;
using ProjectMetadataPlatform.Domain.Auth;
using ProjectMetadataPlatform.Domain.Billing;
using ProjectMetadataPlatform.Domain.BusinessUnits;
using ProjectMetadataPlatform.Domain.Companies;
using ProjectMetadataPlatform.Domain.Departments;
using ProjectMetadataPlatform.Domain.Logs;
using ProjectMetadataPlatform.Domain.OfficeLocations;
using ProjectMetadataPlatform.Domain.Plugins;
using ProjectMetadataPlatform.Domain.Projects;
using ProjectMetadataPlatform.Domain.Teams;
using ProjectMetadataPlatform.Domain.Users;
using Action = ProjectMetadataPlatform.Domain.Logs.Action;

namespace ProjectMetadataPlatform.Application.Interfaces;

/// <summary>
///     Repository for logging project changes
/// </summary>
public interface ILogRepository
{
    /// <summary>
    /// Adds Logs for changes made to a project. Sets the current User or Token as the Author.
    /// </summary>
    /// <param name="project">The Project changes were made to.</param>
    /// <param name="action">The type of change that was made.</param>
    /// <param name="changes">A list of the changed properties.</param>
    /// <param name="plugin">Optional ProjectPlugin if the action concerns plugin billing.</param>
    /// <param name="globalPlugin">Optional Global Plugin if a global plugin caused the action.</param>
    /// <param name="globalBilling">Optional Global Billing if a global billing object caused the action.</param>
    /// <returns></returns>
    Task AddProjectLogForCurrentActor(
        Project project,
        Action action,
        List<LogChange> changes,
        ProjectPlugin? plugin = null,
        Plugin? globalPlugin = null,
        GlobalBilling? globalBilling = null
    );

    /// <summary>
    /// Adds Logs for changes made to a User. Sets the current User or Token as the Author.
    /// </summary>
    /// <param name="affectedUser">The User changes were made to.</param>
    /// <param name="action">The type of change that was made.</param>
    /// <param name="changes">A list of the changed properties.</param>
    /// <returns></returns>
    Task AddUserLogForCurrentActor(
        ApplicationUser affectedUser,
        Action action,
        List<LogChange> changes
    );

    /// <summary>
    /// Adds Logs for changes made to a GlobalPlugin. Sets the current User or Token as the Author.
    /// </summary>
    /// <param name="globalPlugin">The GlobalPlugin changes were made to.</param>
    /// <param name="action">The type of change that was made.</param>
    /// <param name="changes">A list of the changed properties.</param>
    /// <returns></returns>
    Task AddGlobalPluginLogForCurrentActor(
        Plugin globalPlugin,
        Action action,
        List<LogChange> changes
    );

    /// <summary>
    /// Adds Logs for changes made to a team. Sets the current User or Token as the Author.
    /// </summary>
    /// <param name="team">The team changes were made to.</param>
    /// <param name="action">The type of change that was made.</param>
    /// <param name="changes">A list of the changed properties.</param>
    /// <returns></returns>
    Task AddTeamLogForCurrentActor(Team team, Action action, List<LogChange> changes);

    /// <summary>
    /// Adds Logs for changes made to a bu. Sets the current User or Token as the Author.
    /// </summary>
    /// <param name="bu">The bu changes were made to.</param>
    /// <param name="action">The type of change that was made.</param>
    /// <param name="changes">A list of the changed properties.</param>
    /// <returns></returns>
    Task AddBusinessUnitLogForCurrentActor(BusinessUnit bu, Action action, List<LogChange> changes);

    /// <summary>
    /// Adds Logs for changes made to a department. Sets the current User or Token as the Author.
    /// </summary>
    /// <param name="department">The department changes were made to.</param>
    /// <param name="action">The type of change that was made.</param>
    /// <param name="changes">A list of the changed properties.</param>
    /// <returns></returns>
    Task AddDepartmentLogForCurrentActor(
        Department department,
        Action action,
        List<LogChange> changes
    );

    /// <summary>
    /// Adds Logs for changes made to a company. Sets the current User or Token as the Author.
    /// </summary>
    /// <param name="company">The company changes were made to.</param>
    /// <param name="action">The type of change that was made.</param>
    /// <param name="changes">A list of the changed properties.</param>
    /// <returns></returns>
    Task AddCompanyLogForCurrentActor(Company company, Action action, List<LogChange> changes);

    /// <summary>
    /// Adds Logs for changes made to a officeLocation. Sets the current User or Token as the Author.
    /// </summary>
    /// <param name="officeLocation">The officeLocation changes were made to.</param>
    /// <param name="action">The type of change that was made.</param>
    /// <param name="changes">A list of the changed properties.</param>
    /// <returns></returns>
    Task AddOfficeLocationLogForCurrentActor(
        OfficeLocation officeLocation,
        Action action,
        List<LogChange> changes
    );

    /// <summary>
    /// Adds Logs for changes made to a api token. Sets the current User or Token as the Author.
    /// </summary>
    /// <param name="affectedToken">The token changes were made to.</param>
    /// <param name="action">The type of change that was made.</param>
    /// <param name="changes">A list of the changed properties.</param>
    /// <returns></returns>
    Task AddApiTokenLogForCurrentActor(
        ApiToken affectedToken,
        Action action,
        List<LogChange> changes
    );

    /// <summary>
    /// Adds Logs for changes made to global billing information. Sets the current User or Token as the Author.
    /// </summary>
    /// <param name="globalBilling"> The billing object changes were made to.</param>
    /// <param name="action">The type of change that was made.</param>
    /// <param name="changes">A list of the changed properties.</param>
    /// <returns></returns>
    Task AddGlobalBillingLogForCurrentActor(
        GlobalBilling globalBilling,
        Action action,
        List<LogChange> changes
    );

    /// <summary>
    /// Retrieves the logs for a specific project.
    /// </summary>
    /// <param name="projectId">The unique identifier of the project.</param>
    /// <param name="cursor">Optional Cursor for pagination</param>
    /// <param name="startDate">Optional Startdate for filtering logs.</param>
    /// <param name="endDate">Optional Enddate for filtering logs.</param>
    /// <returns>A list of logs associated with the specified project.</returns>
    Task<IQueryable<Log>> GetLogsForProject(
        int projectId,
        LogCursor? cursor,
        DateTimeOffset? startDate,
        DateTimeOffset? endDate
    );

    /// <summary>
    /// Retrieves logs that match the specified search term.
    /// </summary>
    /// <param name="search">The search term to filter logs.</param>
    /// <param name="startDate">Optional Startdate for filtering logs.</param>
    /// <param name="endDate">Optional Enddate for filtering logs.</param>
    /// <param name="cursor">Optional Cursor for pagination.</param>
    /// <returns>A list of logs that match the search term and the dates.</returns>
    Task<IQueryable<Log>> GetLogsWithSearch(
        string search,
        DateTimeOffset? startDate,
        DateTimeOffset? endDate,
        LogCursor? cursor
    );

    /// <summary>
    /// Retrieves the logs for a specific user.
    /// </summary>
    /// <param name="userId">The unique identifier of the user.</param>
    /// <param name="cursor">Optional Cursor for pagination.</param>
    /// <param name="startDate">Optional Startdate for filtering logs.</param>
    /// <param name="endDate">Optional Enddate for filtering logs.</param>
    /// <returns> A list of logs associated with the specified user.</returns>
    Task<IQueryable<Log>> GetLogsForUser(
        string userId,
        LogCursor? cursor,
        DateTimeOffset? startDate,
        DateTimeOffset? endDate
    );

    /// <summary>
    /// Retrieves the logs for a specific project.
    /// </summary>
    /// <param name="globalPluginId">The unique identifier of the global plugin.</param>
    /// <param name="cursor">Optional Cursor for pagination.</param>
    /// <param name="startDate">Optional Startdate for filtering logs.</param>
    /// <param name="endDate">Optional Enddate for filtering logs.</param>
    /// <returns> A list of logs associated with the specified global plugin.</returns>
    Task<IQueryable<Log>> GetLogsForGlobalPlugin(
        int globalPluginId,
        LogCursor? cursor,
        DateTimeOffset? startDate,
        DateTimeOffset? endDate
    );

    /// <summary>
    /// Retrieves all logs from the database.
    /// </summary>
    /// <returns>A list of all logs, sorted by timestamp.</returns>
    Task<IQueryable<Log>> GetAllLogs(
        LogCursor? cursor,
        DateTimeOffset? startDate,
        DateTimeOffset? endDate
    );
}
