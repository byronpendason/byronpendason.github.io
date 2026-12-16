class ASCalBuilder {

	constructor(calendar, date) {
        if (!date) date = new Date();
        date = new Date(Date.UTC(
            date.getUTCFullYear(), 
            date.getUTCMonth(), 
            date.getUTCDate()
        ));
		this.calendar = calendar;
		this.month = this.getUTCMonth(date);
		this.lastDay = this.getLastDay(date);
		
		this.show();
	}

	getUTCMonth(date) {
        date = new Date(Date.UTC(
            date.getUTCFullYear(), 
            date.getUTCMonth(), 
            date.getUTCDate()
        ));
		let months = [...this.calendar.Months];
		for (let i = 0; i < months.length; i++) {
		  let newMoon = months[i].NewMoon;
          newMoon = new Date(Date.UTC(
              newMoon.getUTCFullYear(),
              newMoon.getUTCMonth(),
              newMoon.getUTCDate()));
          let nextNewMoon = months[i].NextNewMoon;
          nextNewMoon = new Date(Date.UTC(
              nextNewMoon.getUTCFullYear(),
              nextNewMoon.getUTCMonth(),
              nextNewMoon.getUTCDate()));
          if (this.calendar.IsBetween(date, newMoon, nextNewMoon)) {
				return months[i];
			}
		}

		return months.pop(); //if you've made it through all the months of the year, return last month
	}

	getLastDay() {
		let months = [...this.calendar.Months];
		let index = months.indexOf(this.month);

    let newMoon = months[index].NextNewMoon;
		let lastDay = new Date(Date.UTC(
      newMoon.getUTCFullYear(),
      newMoon.getUTCMonth(),
      newMoon.getUTCDate()
    ));
		lastDay.setUTCDate(lastDay.getUTCDate() - 1);
		return lastDay;
		
	}

	show() {
		const monthName = document.getElementById("monthName");
		const monthTable = document.getElementById("monthTable");
		monthName.innerHTML = `${this.month.Name} ${this.month.NewMoon.getUTCFullYear()}`;
		monthTable.innerHTML = '<h4 style="text-align: center;">Sun</h4> <h4 style="text-align: center;">Mon</h4> <h4 style="text-align: center;">Tue</h4>  <h4 style="text-align: center;">Wed</h4> <h4 style="text-align: center;">Thur</h4> <h4 style="text-align: center;">Fri</h4> <h4 style="text-align: center;">Sat</h4>';
		let day = new Date(Date.UTC(
            this.month.NewMoon.getUTCFullYear(),
            this.month.NewMoon.getUTCMonth(),
            this.month.NewMoon.getUTCDate()
        ));
		//day.setDate(day.getUTCDate());
		
		let holidays = [];
		for (let holiday of this.calendar.Holidays) {
			if (holiday.ModernDate >= this.month.NewMoon && holiday.ModernDate <= this.lastDay) {
				holidays.push(holiday);
			}
		}

		for (let i = 0; i < day.getUTCDay(); i++) {
			monthTable.innerHTML += "<span></span>"
		}
		
		let num = 1;
		for (let i = 0; i < this.month.Length; i++) {
			let holiday = null;
			for (let h of holidays) {
				if (
          h.ModernDate.getUTCFullYear() === day.getUTCFullYear() &&
          h.ModernDate.getUTCMonth() === day.getUTCMonth() &&
          h.ModernDate.getUTCDate() === day.getUTCDate() &&
          holiday === null
        ) {
					holiday = h.Name;
				}
			}
			let dateStr = (day.getUTCMonth() + 1) + "/" + day.getUTCDate();
			let text = `<span style="text-align:right; border-style:solid; height: 7em;padding:2px;"><b style="1.25em">${num}</b><br>${dateStr}`;
			if (holiday != null) {
				text += `<br><span style="font-size:0.75em;text-align:center;font-style:italic;float: bottom;">${holiday}</span>`;
			}
			text += "</span>";
			monthTable.innerHTML += text;
			num++;
			day.setUTCDate(day.getUTCDate() + 1);
		}
	}
}