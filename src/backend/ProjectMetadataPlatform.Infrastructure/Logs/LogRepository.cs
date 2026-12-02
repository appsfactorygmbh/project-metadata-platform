using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using ProjectMetadataPlatform.Application.Interfaces;
using ProjectMetadataPlatform.Application.Logs;
using ProjectMetadataPlatform.Domain.Auth;
using ProjectMetadataPlatform.Domain.Billing;
using ProjectMetadataPlatform.Domain.BusinessUnits;
using ProjectMetadataPlatform.Domain.Companies;
using ProjectMetadataPlatform.Domain.Departments;
using ProjectMetadataPlatform.Domain.Errors.AuthExceptions;
using ProjectMetadataPlatform.Domain.Errors.LogExceptions;
using ProjectMetadataPlatform.Domain.Logs;
using ProjectMetadataPlatform.Domain.OfficeLocations;
using ProjectMetadataPlatform.Domain.Plugins;
using ProjectMetadataPlatform.Domain.Projects;
using ProjectMetadataPlatform.Domain.Teams;
using ProjectMetadataPlatform.Domain.Users;
using ProjectMetadataPlatform.Infrastructure.DataAccess;
using static System.DateTimeOffset;
using Action = ProjectMetadataPlatform.Domain.Logs.Action;

namespace ProjectMetadataPlatform.Infrastructure.Logs;

/// <summary>
///  Repository for creating and accessing logs.
/// </summary>
public class LogRepository : RepositoryBase<Log>, ILogRepository
{
    private readonly ProjectMetadataPlatformDbContext _context;
    private readonly IHttpContextAccessor _httpContextAccessor;
    private readonly IUsersRepository _usersRepository;

    private readonly IApiTokenRepository _apiTokenRepository;

    // TODO keep in sync with Action enum and the LogConverter in the Api project
    private static readonly Dictionary<Action, string> ActionMessages = new()
    {
        { Action.ADDED_PROJECT, "created a new project with properties: ," },
        { Action.UPDATED_PROJECT, "updated project properties: set from to," },
        { Action.ARCHIVED_PROJECT, "archived project" },
        { Action.UNARCHIVED_PROJECT, "unarchived project" },
        { Action.ADDED_PROJECT_PLUGIN, "added a plugin to project with properties: = ," },
        { Action.UPDATED_PROJECT_PLUGIN, "updated a plugin in project: set from to , " },
        { Action.REMOVED_PROJECT_PLUGIN, "removed a plugin from project with properties: = ," },
        {
            Action.REMOVED_PROJECT_PLUGIN_WITH_BILLING,
            "removed a plugin with its billing information from project with properties: = ,"
        },
        { Action.ADDED_USER, "added a new user with properties: = ," },
        { Action.UPDATED_USER, "updated user properties: set from to , " },
        { Action.REMOVED_USER, "removed user" },
        { Action.REMOVED_PROJECT, "removed project" },
        { Action.ADDED_GLOBAL_PLUGIN, "added a new global plugin with properties: = ," },
        { Action.UPDATED_GLOBAL_PLUGIN, "updated global plugin properties: set from to , " },
        { Action.ARCHIVED_GLOBAL_PLUGIN, "archived global plugin" },
        { Action.UNARCHIVED_GLOBAL_PLUGIN, "unarchived global plugin" },
        { Action.REMOVED_GLOBAL_PLUGIN, "removed global plugin" },
        { Action.ADDED_TEAM, "created a new team with properties: ," },
        { Action.UPDATED_TEAM, "updated team properties: set from to," },
        { Action.REMOVED_TEAM, "removed team" },
        { Action.ADDED_API_TOKEN, "created a new API token with properties: ," },
        { Action.REGENERATED_API_TOKEN, "regenerated the API token" },
        { Action.REMOVED_API_TOKEN, "removed the API token with properties: ," },
        { Action.ADDED_COMPANY, "created a new company with properties: ," },
        { Action.UPDATED_COMPANY, "updated company properties: set from to," },
        { Action.REMOVED_COMPANY, "removed company" },
        { Action.ADDED_BUSINESS_UNIT, "created a new business unit with properties: ," },
        { Action.UPDATED_BUSINESS_UNIT, "updated business unit properties: set from to," },
        { Action.REMOVED_BUSINESS_UNIT, "removed business unit" },
        { Action.ADDED_DEPARTMENT, "created a new department with properties: ," },
        { Action.UPDATED_DEPARTMENT, "updated department properties: set from to," },
        { Action.REMOVED_DEPARTMENT, "removed department" },
        { Action.ADDED_OFFICE_LOCATION, "created a new office location with properties: ," },
        { Action.UPDATED_OFFICE_LOCATION, "updated office location properties: set from to," },
        { Action.REMOVED_OFFICE_LOCATION, "removed office location" },
        { Action.ADDED_GLOBAL_BILLING, "added new global billing information with properties: ," },
        {
            Action.UPDATED_GLOBAL_BILLING,
            "updated global billing information properties: set from to,"
        },
        { Action.REMOVED_GLOBAL_BILLING, "removed global billing information" },
        {
            Action.ADDED_PROJECT_PLUGIN_BILLING,
            "added billing information to project with properties: = ,"
        },
        {
            Action.UPDATED_PROJECT_PLUGIN_BILLING,
            "updated billing information plugin in project: set from to , "
        },
        {
            Action.REMOVED_PROJECT_PLUGIN_BILLING,
            "removed billing information from project with properties: = ,"
        },
        {
            Action.DELETED_PROJECT_PLUGIN,
            "deleted the project and therefore deleted the plugin with properties: = ,"
        },
        {
            Action.DELETED_PROJECT_PLUGIN_WITH_BILLING,
            "deleted the project and therefore deleted the plugin with its billing information with properties: = ,"
        },
    };

    /// <summary>
    /// initialising context and httpContextAccessor to provide user information
    /// </summary>
    /// <param name="dbContext"></param>
    /// <param name="httpContextAccessor"></param>
    /// <param name="usersRepository"></param>
    /// <param name="apiTokenRepository"></param>
    public LogRepository(
        ProjectMetadataPlatformDbContext dbContext,
        IHttpContextAccessor httpContextAccessor,
        IUsersRepository usersRepository,
        IApiTokenRepository apiTokenRepository
    )
        : base(dbContext)
    {
        _context = dbContext;
        _httpContextAccessor = httpContextAccessor;
        _usersRepository = usersRepository;
        _apiTokenRepository = apiTokenRepository;
    }

    ///  <inheritdoc />
    public async Task AddProjectLogForCurrentActor(
        Project project,
        Action action,
        List<LogChange> changes,
        ProjectPlugin? plugin = null,
        Plugin? globalPlugin = null,
        GlobalBilling? globalBilling = null
    )
    {
        var actionWhiteList = new List<Action>
        {
            Action.ADDED_PROJECT,
            Action.ADDED_PROJECT_PLUGIN,
            Action.UPDATED_PROJECT,
            Action.UPDATED_PROJECT_PLUGIN,
            Action.REMOVED_PROJECT_PLUGIN,
            Action.DELETED_PROJECT_PLUGIN,
            Action.REMOVED_PROJECT_PLUGIN_WITH_BILLING,
            Action.DELETED_PROJECT_PLUGIN_WITH_BILLING,
            Action.ARCHIVED_PROJECT,
            Action.UNARCHIVED_PROJECT,
            Action.REMOVED_PROJECT,
            Action.ADDED_PROJECT_PLUGIN_BILLING,
            Action.UPDATED_PROJECT_PLUGIN_BILLING,
            Action.REMOVED_PROJECT_PLUGIN_BILLING,
        };

        if (!actionWhiteList.Contains(action))
        {
            throw new LogActionNotSupportedException(action, nameof(project));
        }

        var log = await PrepareGenericLogForCurrentActor(action, changes);

        log.Project = project;
        log.ProjectId = project.Id;
        log.ProjectName = _context
            .Entry(project)
            .Property<string>(nameof(Project.ProjectName))
            .OriginalValue;
        log.PluginName = plugin?.DisplayName
            ?? plugin?.Plugin?.PluginName
            ?? globalPlugin?.PluginName;
        log.GlobalPlugin = globalPlugin;
        log.GlobalPluginId = globalPlugin?.Id;
        log.GlobalPluginName =
            globalPlugin != null
                ? _context
                    .Entry(globalPlugin)
                    .Property<string>(nameof(Plugin.PluginName))
                    .OriginalValue
                : null;
        log.GlobalBilling = globalBilling;
        log.GlobalBillingId = globalBilling?.Id;
        log.GlobalBillingKind = globalBilling?.BillingKind;
        _ = _context.Logs.Add(log);
    }

    ///  <inheritdoc />
    public async Task AddUserLogForCurrentActor(
        ApplicationUser affectedUser,
        Action action,
        List<LogChange> changes
    )
    {
        var actionWhiteList = new List<Action>
        {
            Action.ADDED_USER,
            Action.UPDATED_USER,
            Action.REMOVED_USER,
        };

        if (!actionWhiteList.Contains(action))
        {
            throw new LogActionNotSupportedException(action, nameof(affectedUser));
        }

        var log = await PrepareGenericLogForCurrentActor(action, changes);

        log.AffectedUser = affectedUser;
        log.AffectedUserId = affectedUser.Id;
        log.AffectedUserEmail = _context
            .Entry(affectedUser)
            .Property<string?>(nameof(ApplicationUser.Email))
            .OriginalValue;

        _ = _context.Logs.Add(log);
    }

    ///  <inheritdoc />
    public async Task AddGlobalPluginLogForCurrentActor(
        Plugin globalPlugin,
        Action action,
        List<LogChange> changes
    )
    {
        var actionWhiteList = new List<Action>
        {
            Action.ADDED_GLOBAL_PLUGIN,
            Action.UPDATED_GLOBAL_PLUGIN,
            Action.ARCHIVED_GLOBAL_PLUGIN,
            Action.UNARCHIVED_GLOBAL_PLUGIN,
            Action.REMOVED_GLOBAL_PLUGIN,
        };

        if (!actionWhiteList.Contains(action))
        {
            throw new LogActionNotSupportedException(action, nameof(globalPlugin));
        }

        var log = await PrepareGenericLogForCurrentActor(action, changes);

        log.GlobalPlugin = globalPlugin;
        log.GlobalPluginId = globalPlugin.Id;
        log.GlobalPluginName = _context
            .Entry(globalPlugin)
            .Property<string>(nameof(Plugin.PluginName))
            .OriginalValue;

        _ = _context.Logs.Add(log);
    }

    ///  <inheritdoc />
    public async Task AddTeamLogForCurrentActor(Team team, Action action, List<LogChange> changes)
    {
        var actionWhiteList = new List<Action>
        {
            Action.ADDED_TEAM,
            Action.UPDATED_TEAM,
            Action.REMOVED_TEAM,
        };

        if (!actionWhiteList.Contains(action))
        {
            throw new LogActionNotSupportedException(action, nameof(team));
        }

        var log = await PrepareGenericLogForCurrentActor(action, changes);

        log.Team = team;
        log.TeamId = team.Id;
        log.TeamName = team.TeamName;
        _ = _context.Logs.Add(log);
    }

    ///  <inheritdoc />
    public async Task AddBusinessUnitLogForCurrentActor(
        BusinessUnit bu,
        Action action,
        List<LogChange> changes
    )
    {
        var actionWhiteList = new List<Action>
        {
            Action.ADDED_BUSINESS_UNIT,
            Action.UPDATED_BUSINESS_UNIT,
            Action.REMOVED_BUSINESS_UNIT,
        };

        if (!actionWhiteList.Contains(action))
        {
            throw new LogActionNotSupportedException(action, nameof(bu));
        }

        var log = await PrepareGenericLogForCurrentActor(action, changes);

        log.BusinessUnit = bu;
        log.BusinessUnitId = bu.Id;
        log.BusinessUnitName = bu.BusinessUnitName;
        _ = _context.Logs.Add(log);
    }

    ///  <inheritdoc />
    public async Task AddDepartmentLogForCurrentActor(
        Department department,
        Action action,
        List<LogChange> changes
    )
    {
        var actionWhiteList = new List<Action>
        {
            Action.ADDED_DEPARTMENT,
            Action.UPDATED_DEPARTMENT,
            Action.REMOVED_DEPARTMENT,
        };

        if (!actionWhiteList.Contains(action))
        {
            throw new LogActionNotSupportedException(action, nameof(department));
        }

        var log = await PrepareGenericLogForCurrentActor(action, changes);

        log.Department = department;
        log.DepartmentId = department.Id;
        log.DepartmentName = department.DepartmentName;
        _ = _context.Logs.Add(log);
    }

    ///  <inheritdoc />
    public async Task AddCompanyLogForCurrentActor(
        Company company,
        Action action,
        List<LogChange> changes
    )
    {
        var actionWhiteList = new List<Action>
        {
            Action.ADDED_COMPANY,
            Action.UPDATED_COMPANY,
            Action.REMOVED_COMPANY,
        };

        if (!actionWhiteList.Contains(action))
        {
            throw new LogActionNotSupportedException(action, nameof(company));
        }

        var log = await PrepareGenericLogForCurrentActor(action, changes);

        log.Company = company;
        log.CompanyId = company.Id;
        log.CompanyName = company.CompanyName;
        _ = _context.Logs.Add(log);
    }

    ///  <inheritdoc />
    public async Task AddOfficeLocationLogForCurrentActor(
        OfficeLocation officeLocation,
        Action action,
        List<LogChange> changes
    )
    {
        var actionWhiteList = new List<Action>
        {
            Action.ADDED_OFFICE_LOCATION,
            Action.UPDATED_OFFICE_LOCATION,
            Action.REMOVED_OFFICE_LOCATION,
        };

        if (!actionWhiteList.Contains(action))
        {
            throw new LogActionNotSupportedException(action, nameof(officeLocation));
        }

        var log = await PrepareGenericLogForCurrentActor(action, changes);

        log.OfficeLocation = officeLocation;
        log.OfficeLocationId = officeLocation.Id;
        log.OfficeLocationName = officeLocation.OfficeLocationName;
        _ = _context.Logs.Add(log);
    }

    ///  <inheritdoc />
    public async Task AddGlobalBillingLogForCurrentActor(
        GlobalBilling globalBilling,
        Action action,
        List<LogChange> changes
    )
    {
        var actionWhiteList = new List<Action>
        {
            Action.ADDED_GLOBAL_BILLING,
            Action.UPDATED_GLOBAL_BILLING,
            Action.REMOVED_GLOBAL_BILLING,
        };

        if (!actionWhiteList.Contains(action))
        {
            throw new LogActionNotSupportedException(action, nameof(globalBilling));
        }

        var log = await PrepareGenericLogForCurrentActor(action, changes);

        log.GlobalBilling = globalBilling;
        log.GlobalBillingId = globalBilling.Id;
        log.GlobalBillingKind = globalBilling.BillingKind;
        _ = _context.Logs.Add(log);
    }

    ///  <inheritdoc />
    public async Task AddApiTokenLogForCurrentActor(
        ApiToken affectedToken,
        Action action,
        List<LogChange> changes
    )
    {
        var actionWhiteList = new List<Action>
        {
            Action.ADDED_API_TOKEN,
            Action.REGENERATED_API_TOKEN,
            Action.REMOVED_API_TOKEN,
        };

        if (!actionWhiteList.Contains(action))
        {
            throw new LogActionNotSupportedException(action, nameof(affectedToken));
        }

        var log = await PrepareGenericLogForCurrentActor(action, changes);

        log.AffectedToken = affectedToken;
        log.AffectedTokenId = affectedToken.Id;
        log.AffectedTokenName = affectedToken.Name;

        _ = _context.Logs.Add(log);
    }

    /// <summary>
    /// Prepares a generic log entry for the current user or token.
    /// </summary>
    /// <param name="action">The action performed by the user.</param>
    /// <param name="changes">The list of changes associated with the action.</param>
    /// <returns>A task that represents the asynchronous operation. The task result contains the prepared log entry.</returns>
    private async Task<Log> PrepareGenericLogForCurrentActor(Action action, List<LogChange> changes)
    {
        return _httpContextAccessor.HttpContext?.User.FindFirstValue(
            ClaimTypes.AuthenticationMethod
        ) switch
        {
            "JWT Token" => await PrepareGenericLogForCurrentUser(action, changes),
            "API Token" => await PrepareGenericLogForCurrentApiToken(action, changes),
            _ => throw new UnknownAuthentificationMethodException(),
        };
    }

    /// <summary>
    /// Prepares a generic log entry for the current user.
    /// </summary>
    /// <param name="action">The action performed by the user.</param>
    /// <param name="changes">The list of changes associated with the action.</param>
    /// <returns>A task that represents the asynchronous operation. The task result contains the prepared log entry.</returns>
    private async Task<Log> PrepareGenericLogForCurrentUser(Action action, List<LogChange> changes)
    {
        var email = _httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.Email)
            ?? "Unknown user";
        var author = await _usersRepository.GetUserByEmailAsync(email);

        var log = new Log
        {
            AuthorName = author.Email,
            AuthorId = author.Id,
            AuthorTokenId = null,
            Action = action,
            TimeStamp = UtcNow,
            Changes = changes,
        };
        return log;
    }

    /// <summary>
    /// Prepares a generic log entry for the current token.
    /// </summary>
    /// <param name="action">The action performed by the user.</param>
    /// <param name="changes">The list of changes associated with the action.</param>
    /// <returns>A task that represents the asynchronous operation. The task result contains the prepared log entry.</returns>
    private async Task<Log> PrepareGenericLogForCurrentApiToken(
        Action action,
        List<LogChange> changes
    )
    {
        var name = _httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.Name)
            ?? "Unknown Token";
        var author = await _apiTokenRepository.GetApiTokenByName(name);

        var log = new Log
        {
            AuthorName = author.Name,
            AuthorId = null,
            AuthorTokenId = author.Id,
            AuthorToken = author,
            Action = action,
            TimeStamp = UtcNow,
            Changes = changes,
        };
        return log;
    }

    ///  <inheritdoc />
    public async Task<IQueryable<Log>> GetLogsForProject(
        int projectId,
        LogCursor? cursor,
        DateTimeOffset? startDate,
        DateTimeOffset? endDate
    )
    {
        var res = _context
            .Logs.AsNoTracking()
            .Include(l => l.Changes)
            .Include(l => l.Project)
            .Include(l => l.Author)
            .Include(l => l.AuthorToken)
            .Where(log => log.ProjectId == projectId);

        res = ApplyDateFilter(res, startDate, endDate);
        return ApplyCursorAndSort(res, cursor);
    }

    ///  <inheritdoc />
    public async Task<IQueryable<Log>> GetLogsWithSearch(
        string search,
        DateTimeOffset? startDate,
        DateTimeOffset? endDate,
        LogCursor? cursor
    )
    {
        var actionsToInclude = ActionMessages
            .Keys.Where(action =>
                ActionMessages[action]
                    .Contains(search, System.StringComparison.InvariantCultureIgnoreCase)
            )
            .ToList();

        var res = _context
            .Logs.AsNoTracking()
            .Include(l => l.Changes)
            .Include(l => l.Author)
            .Include(l => l.AuthorToken)
            .Where(log =>
                (log.AuthorName != null && EF.Functions.ILike(log.AuthorName, $"%{search}%"))
                || (
                    log.AffectedUserEmail != null
                    && EF.Functions.ILike(log.AffectedUserEmail, $"%{search}%")
                )
                || (
                    log.GlobalPluginName != null
                    && EF.Functions.ILike(log.GlobalPluginName, $"%{search}%")
                )
                || actionsToInclude.Contains(log.Action)
                || (log.ProjectName != null && EF.Functions.ILike(log.ProjectName, $"%{search}%"))
                || (log.TeamName != null && EF.Functions.ILike(log.TeamName, $"%{search}%"))
                || (
                    log.AffectedTokenName != null
                    && EF.Functions.ILike(log.AffectedTokenName, $"%{search}%")
                )
                || (log.CompanyName != null && EF.Functions.ILike(log.CompanyName, $"%{search}%"))
                || (
                    log.DepartmentName != null
                    && EF.Functions.ILike(log.DepartmentName, $"%{search}%")
                )
                || (
                    log.BusinessUnitName != null
                    && EF.Functions.ILike(log.BusinessUnitName, $"%{search}%")
                )
                || (
                    log.OfficeLocationName != null
                    && EF.Functions.ILike(log.OfficeLocationName, $"%{search}%")
                )
                || (
                    log.GlobalBillingKind != null
                    && EF.Functions.ILike(log.GlobalBillingKind, $"%{search}%")
                )
                || (log.PluginName != null && EF.Functions.ILike(log.PluginName, $"%{search}%"))
                || (
                    log.Changes != null
                    && log.Changes.Any(change =>
                        EF.Functions.ILike(change.Property, $"%{search}%")
                        || EF.Functions.ILike(change.OldValue, $"%{search}%")
                        || EF.Functions.ILike(change.NewValue, $"%{search}%")
                    )
                )
            );

        res = ApplyDateFilter(res, startDate, endDate);

        return ApplyCursorAndSort(res, cursor);
    }

    ///  <inheritdoc />
    public async Task<IQueryable<Log>> GetLogsForUser(
        string userId,
        LogCursor? cursor,
        DateTimeOffset? startDate,
        DateTimeOffset? endDate
    )
    {
        var res = _context
            .Logs.AsNoTracking()
            .Include(l => l.Changes)
            .Include(l => l.AffectedUser)
            .Include(l => l.AuthorToken)
            .Include(l => l.Author)
            .Where(log => log.AffectedUserId == userId);

        res = ApplyDateFilter(res, startDate, endDate);
        return ApplyCursorAndSort(res, cursor);
    }

    ///  <inheritdoc />
    public async Task<IQueryable<Log>> GetLogsForGlobalPlugin(
        int globalPluginId,
        LogCursor? cursor,
        DateTimeOffset? startDate,
        DateTimeOffset? endDate
    )
    {
        var res = _context
            .Logs.AsNoTracking()
            .Include(l => l.Changes)
            .Include(l => l.GlobalPlugin)
            .Include(l => l.Author)
            .Include(l => l.AuthorToken)
            .Where(log => log.GlobalPluginId == globalPluginId);

        res = ApplyDateFilter(res, startDate, endDate);
        return ApplyCursorAndSort(res, cursor);
    }

    ///  <inheritdoc />
    public async Task<IQueryable<Log>> GetAllLogs(
        LogCursor? cursor,
        DateTimeOffset? startDate,
        DateTimeOffset? endDate
    )
    {
        IQueryable<Log> res = GetEverything()
            .Include(log => log.Project)
            .Include(log => log.Team)
            .Include(log => log.AffectedToken)
            .Include(log => log.Company)
            .Include(log => log.Department)
            .Include(log => log.BusinessUnit)
            .Include(log => log.OfficeLocation)
            .Include(log => log.Author)
            .Include(l => l.AuthorToken)
            .Include(log => log.Changes);

        res = ApplyDateFilter(res, startDate, endDate);
        return ApplyCursorAndSort(res, cursor);
    }

    private static IQueryable<Log> ApplyCursorAndSort(IQueryable<Log> query, LogCursor? cursor)
    {
        if (cursor != null)
        {
            query = query.Where(l =>
                l.TimeStamp < cursor.TimeStamp
                || (l.TimeStamp == cursor.TimeStamp && l.Id < cursor.Id)
            );
        }

        return query.OrderByDescending(l => l.TimeStamp).ThenByDescending(l => l.Id);
    }

    private static IQueryable<Log> ApplyDateFilter(
        IQueryable<Log> query,
        DateTimeOffset? startDate,
        DateTimeOffset? endDate
    )
    {
        if (startDate.HasValue)
        {
            var startUtc = startDate.Value.ToUniversalTime();
            query = query.Where(l => l.TimeStamp >= startUtc);
        }

        if (endDate.HasValue)
        {
            var endUtc = endDate.Value.ToUniversalTime();
            query = query.Where(l => l.TimeStamp <= endUtc);
        }

        return query;
    }
}
