function btnGetCalendar_click() {
    // TODO fix me
    var selectedYear = parseInt($('#txt-input-year').val());
    var date = new Date(selectedYear, 6, 15, 0, 0, 0);
    getCalendar(date);
    builder = new ASCalBuilder(calendar);
    $('#converted-date').html('');
    $('#txt-date-to-convert[type=date]').val('');
    
}

function getCalendar(date, forceReload = false) {
    if (forceReload || date.getFullYear() !== calendar.Year) calendar.Load(date);
    buildTables();
    //$('#lbl-intercalary-year').html(calendar.IsLeapYear ? "Intercalary Year" : "Regular Year");
    //$('#lbl-metonic-year').html(` ${calendar.MetonicYear}`);
 
}

function btnConvertDate_click() {
    var date = new Date(document.getElementById('txt-date-to-convert').value);

 var selectedDate = new Date(Date.UTC(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate()));
    
    var dateYear = selectedDate.getUTCFullYear();
    if(dateYear != calendar.Year) {
        getCalendar(selectedDate);
    }
    var asDate = calendar.ConvertDate(selectedDate);      
    $('#converted-date').html(asDate);
    $('#txt-input-year').val('');
}

function buildTables() {
    if (calendar.Year <= 0) $('#lbl-selected-year').html(`${Math.abs(calendar.Year - 1)} BCE`);
    else $('#lbl-selected-year').html(`${calendar.Year} CE`);
    $('#lbl-selected-year-he').html(calendar.YearHE);
    
    //$('#lbl-today').text(calendar.ConvertDate(new Date()));
    buildMonthTable("months", calendar.Months);
    buildHolidayTable("holiday-high", calendar.Holidays, "high");     
    buildHolidayTable("holiday-minor", calendar.Holidays, "minor");       
}

function buildHolidayTable(id, holidays, filter){

    // Set up
    var headerRow = $('<tr>');
    headerRow.append($('<th class="holiday-name">').html("Holiday"));
    headerRow.append($('<th>').html("Date"));
    headerRow.append($('<th>').html("Anglo-Saxon Date"));

    var tbody = $('<tbody>');
    holidays.forEach(holiday => {
        var row = $('<tr>');
        if(holiday.Type == filter) {
            var col = $('<td>').html(holiday.Name);
            if(holiday.Link != undefined && holiday.Link != null) {
                col.append(' <a href="' + holiday.Link.Url + '" target="_blank">' + holiday.Link.Text + "</a>");
            } 
            row.append(col);
            row.append($('<td>').html(prettyDate(holiday.ModernDate)));
            row.append($('<td>').html(holiday.AngloSaxonDate));            
        }
        tbody.append(row);
    });

    // manipulate table in DOM
    var table = $('#'+id);
    table.html(''); // clear anything already there
    table.append($('<thead>').append(headerRow));
    table.append(tbody);
}

function buildMonthTable(id, months) {
    // Set up
    var headerRow = $('<tr>');
    headerRow.append($('<th class="holiday-name">').html("Month"));
    headerRow.append($('<th>').html("Starts"));
    headerRow.append($('<th>').html("Full Moon"));

    var tbody = $('<tbody>');
    months.forEach(month => {
        var row = $('<tr>');
        row.append($('<td>').html(month.Name));
        row.append($('<td>').html(prettyDate(month.NewMoon)));
        row.append($('<td>').html(prettyDate(month.FullMoon)));            
        tbody.append(row);
    });

    // manipulate table in DOM
    var table = $('#'+id);
    table.html(''); // clear anything already there
    table.append($('<thead>').append(headerRow));
    table.append(tbody);       
}

// Just for my sanity. 
function prettyDate(date) {
	date = new Date(Date.UTC(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate()
    ));
    if (date === null || date === "")
        return "";
    var weekdays = ['Sun','Mon','Tues','Wed','Thurs','Fri','Sat'];
    var months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return weekdays[date.getUTCDay()] + " " + months[date.getUTCMonth()] + " " + date.getUTCDate() + `, ${date.getUTCFullYear() > 0 ? date.getUTCFullYear() : Math.abs(date.getUTCFullYear() - 1)} ${date.getUTCFullYear() > 0 ? "CE" : "BCE"}`;
}