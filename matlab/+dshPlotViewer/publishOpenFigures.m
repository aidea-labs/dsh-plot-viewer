function publishOpenFigures()
% Export the completed batch figures to the Plot Viewer directory.
    plotDir = getenv('DSH_PLOT_DIR');
    if ~isfolder(plotDir)
        return;
    end

    figures = findobj(groot, 'Type', 'figure');
    if isempty(figures)
        return;
    end

    % The viewer only scans the top-level directory. Write there after export.
    stagingDir = tempname(plotDir);
    [created, message] = mkdir(stagingDir);
    if ~created
        fprintf(2, 'DSH Plot Viewer: %s\n', message);
        return;
    end
    cleanup = onCleanup(@() rmdir(stagingDir, 's')); %#ok<NASGU>
    [~, token] = fileparts(stagingDir);

    for k = 1:numel(figures)
        fig = figures(k);
        if ~isgraphics(fig, 'figure') || isempty(fig.Children)
            continue;
        end

        timestamp = posixtime(datetime('now', 'TimeZone', 'UTC')) * 1e9;
        filename = sprintf('%.0f_matlab_%03d_%s.png', timestamp, k, token);
        stagedFile = fullfile(stagingDir, filename);

        try
            if exist('exportgraphics', 'file') || exist('exportgraphics', 'builtin')
                exportgraphics(fig, stagedFile, 'Resolution', 150);
            else
                print(fig, stagedFile, '-dpng', '-r150');
            end
            [published, message] = movefile(stagedFile, fullfile(plotDir, filename));
            if ~published
                fprintf(2, 'DSH Plot Viewer: %s\n', message);
            end
        catch errorInfo
            fprintf(2, 'DSH Plot Viewer: %s\n', errorInfo.message);
        end
    end
end
