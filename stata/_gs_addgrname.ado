program define _gs_addgrname
    // 按理来说我应该只支持 17+ 来着，但是 ChatGPT 给的 15，就先这么写着吧。
    version 15

    // Delegate registration to the installed Stata code under a different name.
    capture program list dsh_original_addgraph
    if _rc {
        quietly findfile _gs_addgrname.ado, path(UPDATES;BASE)
        local original `"`r(fn)'"'
        tempfile delegate
        quietly filefilter `"`original'"' `"`delegate'"', ///
            from("program _gs_addgrname") to("program dsh_original_addgraph")
        quietly run `"`delegate'"'
    }
    dsh_original_addgraph `0'
    capture quietly PublishGraph
end

program define PublishGraph
    local plot_dir : environment DSH_PLOT_DIR
    if `"`plot_dir'"' == "" | "`c(graphics)'" != "on" exit

    tempfile token
    local token = substr("`token'", strrpos("`token'", "/") + 1, .)
    local time = clock("`c(current_date)' `c(current_time)'", "DMYhms")
    local offset : environment DSH_STATA_UTC_OFFSET
    local offset = real("`offset'")
    if !missing(`offset') local time = `time' + `offset' * 60000
    local stamp = trim(string((`time' - tc(01jan1970 00:00:00)) * 1000000, "%21.0f"))
    local previous = real("${DSH_STATA_PLOT_SEQUENCE}")
    local sequence = cond(missing(`previous'), 1, `previous' + 1)
    local order : display %08.0f `sequence'
    local id "`stamp'_stata_`order'_`token'"

    // Publish only after Stata has closed the PNG and completed the write.
    capture quietly gr_export `"`plot_dir'/`id'.tmp"', as(png) width(1400)
    if _rc exit

    // A nodraw command can leave the previously displayed graph on the canvas.
    quietly checksum `"`plot_dir'/`id'.tmp"'
    local signature "`r(checksum)'/`r(filelen)'"
    local quote = char(39)
    local shell_dir = subinstr(`"`plot_dir'"', char(39), char(39) + char(34) + char(39) + char(34) + char(39), .)
    if "`signature'" != "${DSH_STATA_PLOT_SIGNATURE}" {
        quietly shell /bin/mv -- `quote'`shell_dir'/`id'.tmp`quote' `quote'`shell_dir'/`id'.png`quote'
        capture confirm file `"`plot_dir'/`id'.png"'
        if !_rc {
            global DSH_STATA_PLOT_SEQUENCE `sequence'
            global DSH_STATA_PLOT_SIGNATURE `signature'
        }
    }
    capture erase `"`plot_dir'/`id'.tmp"'
end
