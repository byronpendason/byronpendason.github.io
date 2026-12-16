// === AstroCalc ===
// Written by Byron Pendason to easier retrieve needed data from Astronomy Engine

class AstroCalc {
	static nextFullMoon(date) {
		return Astronomy.SearchMoonPhase(180, date, 45).date;
	}
	static nextNewMoon(date) {
		return Astronomy.SearchMoonPhase(0, date, 45).date;
	}
	static getSummerSolstice(year) {
		return Astronomy.Seasons(year).jun_solstice.date;
	}
	static getWinterSolstice(year) {
		return Astronomy.Seasons(year).dec_solstice.date;
	}
    static getSunrise(date, observer) {
        let time = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, 1, date, 1);
        if (time === null) return null; 
        return time.date;
    }
    static getSunset(date, observer) {
        let time = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, -1, date, 1);
        if (time === null) return null; 
        return time.date;
    }
    static getMoonrise(date, observer) {
        let time = Astronomy.SearchRiseSet(Astronomy.Body.Moon, observer, 1, date, 1);
        if (time === null) return null; 
        return time.date;
    }
    static getMoonset(date, observer) {
        let time = Astronomy.SearchRiseSet(Astronomy.Body.Moon, observer, -1, date, 1);
        if (time === null) return null; 
        return time.date;
    }
	static toJulian(d) {
		let yr = d.getUTCFullYear();
		let century = Math.floor(yr / 100);
		let offset = Math.ceil(century * 0.75) - 2;
		var j = new Date(d);
		j.setUTCDate(d.getUTCDate() - offset);
		return j;
	}
}
 
// === ASCal ===
// by Byron Pendason
class Calendar {
	constructor(date, latitude=latitude, longitude=longitude, altitude=altitude) {
        let year = date.getUTCFullYear();
		if (year <= 100) {
			alert("A year must be after the year 100 CE.")
			return;
		}
        // Tamworth, UK, is default, because it's higher in elevation than UK average of 25m, so better new moon visibility. London's elevation, for example, is 8 meters.
        this.observer = new Astronomy.Observer(latitude, longitude, altitude);
		
        this.Load(date);
	}
	Load(date) {
        this._loading = true;
        let year = date.getUTCFullYear();
        this._previous_year = false;
        if (this.observer.latitude < 0) {
            this._southern_hemisphere = true;
		    this.Year = year;
		    this.Months = new Array();
		    this.YearHE = this.calculateHumanEraYear(this.Year);
		    this.WinterSolstice = AstroCalc.getSummerSolstice(this.Year + 1);
		    this.SummerSolstice = AstroCalc.getWinterSolstice(this.Year);
            if (date < this.getNewMoon(AstroCalc.getSummerSolstice(this.Year))) {
                this.Year = year - 1;
                this.YearHE = this.calculateHumanEraYear(this.Year);
                this.WinterSolstice = AstroCalc.getSummerSolstice(this.Year + 1);
                this.SummerSolstice = AstroCalc.getWinterSolstice(this.Year);
                this._previous_year = true;
            }
        } else {
            this._southern_hemisphere = false;
		    this.Year = year;
		    this.Months = new Array();
		    this.YearHE = this.calculateHumanEraYear(this.Year);
		    this.WinterSolstice = AstroCalc.getWinterSolstice(this.Year);
		    this.SummerSolstice = AstroCalc.getSummerSolstice(this.Year);
        }
        this.IsLeapYear = false;
		this.Holidays = new Array();

		let lastYule = AstroCalc.getWinterSolstice(this.Year - 1);
        if (this._southern_hemisphere) {
            lastYule = AstroCalc.getSummerSolstice(this.Year);
        }
        
		let newMoons = [];
		let fullMoons = [];
		
		let newMoon = this.getNewMoon(this.addDays(lastYule, -7));
        if (newMoon < lastYule) newMoon = this.getNewMoon(lastYule);
		let fullMoon;

		newMoons.push(newMoon);

		while (newMoon < this.WinterSolstice) {
			fullMoon = this.getFullMoon(newMoon);
            fullMoon = new Date(Date.UTC(
                fullMoon.getUTCFullYear(),
                fullMoon.getUTCMonth(),
                fullMoon.getUTCDate()));
			fullMoons.push(fullMoon);

			newMoon = this.getNewMoon(fullMoon); 
            newMoon = new Date(Date.UTC(
                newMoon.getUTCFullYear(),
                newMoon.getUTCMonth(),
                newMoon.getUTCDate()));
			newMoons.push(newMoon);
		}
        
        let monthNames = [];
		monthNames.push("Æfterra Ġēola");
		monthNames.push("Solmōnaþ");
		monthNames.push("Hreðmōnaþ")
		monthNames.push("Ēosturmōnaþ");
		monthNames.push("Þrimilcemōnaþ");
		monthNames.push("Ærra Liða");
		monthNames.push("Æfterra Liða");
        monthNames.push("Þriliða"); // This will be trimmed if there's only 12 lunar months.
		monthNames.push("Weodmōnaþ");
		monthNames.push("Hāliġmōnaþ");
		monthNames.push("Winterfylleþ");
		monthNames.push("Blōtmōnaþ");
		monthNames.push("Ærra Ġēola");
        
        if (fullMoons.length == 12) {
            monthNames.splice(7, 1);
            this.IsLeapYear = false;
        } else if (fullMoons.length == 13) {
            this.IsLeapYear = true;
        }
/* Disabling this for now, let's rely solely on. visible crescent.
		// Adjust the new-moon boundaries before creating the Months list.
        // Each interval should be 29 or 30 days.
        for (let i = 0; i < fullMoons.length; i++) {
            let length = Math.round(
                (newMoons[i + 1].getTime() - newMoons[i].getTime()) / 86400000
            );

            while (length > 30) {
                newMoons[i + 1] = new Date(newMoons[i + 1].getTime() - 86400000);
                length = Math.round(
                    (newMoons[i + 1].getTime() - newMoons[i].getTime()) / 86400000
                );
            }

            while (length < 29) {
                newMoons[i + 1] = new Date(newMoons[i + 1].getTime() + 86400000);
                length = Math.round(
                    (newMoons[i + 1].getTime() - newMoons[i].getTime()) / 86400000
                );
            }
            
            
        }
        */
        this.Months = [];

        for (let i = 0; i < fullMoons.length; i++) {
            this.Months.push({
                Name: monthNames[i],
                NewMoon: new Date(newMoons[i]),
                FullMoon: new Date(fullMoons[i]),
                NextNewMoon: new Date(newMoons[i + 1]),
                Length: Math.round(
                    (newMoons[i + 1].getTime() - newMoons[i].getTime()) / 86400000
                ),
            });
            
        }
		
		this.addHoliday("Ġeāres Dæġ (New Year's Day)", this.Months[0].NewMoon, "minor", { Text: "(Old English Thesaurus)", Url: "http://oldenglishthesaurus.arts.gla.ac.uk/category/?id=9620"});
		this.addHoliday("Ēosturdæġ", this.Months[3].FullMoon, "high", null);
		this.addHoliday("Midsumor", this.SummerSolstice, "high", null);
		this.addHoliday("Winter's Night", this.Months[this.IsLeapYear ? 10 : 9].FullMoon, "high", null);
		this.addHoliday("Ġēola", this.WinterSolstice, "high", null);
		this.addHoliday("Blōstmfrēols", this.addDays(this.Months[4].NewMoon, -1), "minor", { Text: "(Lārhūs Fyrnsida)", Url: "https://larhusfyrnsida.com/2017/03/18/blostmfreols/" });
		this.addHoliday("Mōdraniht (Traditional)", this.calculateMothersNight(0), "minor", null);
		this.addHoliday("Mōdraniht (Mine Wyrtruman)", this.calculateMothersNight(2), "minor", null);

		this.Holidays.sort(function(a, b) { return a.ModernDate - b.ModernDate });
        this._loading = false;
	}
    getFullMoon(date) {
        let fullMoon = AstroCalc.nextFullMoon(date);
        let fullMoonDate = new Date(Date.UTC(
            fullMoon.getUTCFullYear(),
            fullMoon.getUTCMonth(),
            fullMoon.getUTCDate()
        ));
        let sunset = AstroCalc.getSunset(fullMoonDate, this.observer);
        
        // If the full moon is after sunset, the full moon is the next day
        if (fullMoon > sunset) fullMoonDate = this.addDays(fullMoonDate, 1); //
        
        date = fullMoonDate;
        date = new Date(Date.UTC(
            date.getUTCFullYear(),
            date.getUTCMonth(),
            date.getUTCDate()
        ));
        
        return date
    }
	getNewMoon(date) {
		let darkMoon = new Date(AstroCalc.nextNewMoon(date));
        date = darkMoon;
        let {q, v} = this.getQandV(date);
       
        while (q === null || v === null || (q < -0.014 && v < 2)){
            // If it has searched through 5 days, and not found a result, use that as the new moon and let the month lengths adjuster algorithm smooth it out.
            // In practice, I've never seen this actually triggered. It's just here as a failsafe.
            if (date.getTime() - darkMoon.getTime() > 5 * 24 * 60 * 60 * 1000) {
                console.log(darkMoon.toISOString(), date.toISOString());
                break;
            }
            date = this.addDays(date, 1);
            ({q, v} = this.getQandV(date));
        }
        
        date = new Date(Date.UTC(
            date.getUTCFullYear(),
            date.getUTCMonth(),
            date.getUTCDate()
        ));

		date = this.addDays(date, 1);     //sunset began the day, so add a day to bring it in sync with Anglo-Saxon reckoning
        console.log(`${date.toISOString()} q=${q} v=${v}`)
        return date;   
	}
    getQandV(date) {
        let sunset = AstroCalc.getSunset(date, this.observer);
        let moonset = AstroCalc.getMoonset(date, this.observer);
        
        // if moonset is before sunset, the new crescent won't be visible
        if (sunset === null || moonset === null || sunset >= moonset) return {q: null, v: null}
        
        //calculate arcl
        let bestTime = new Date(sunset.getTime() + (moonset.getTime() - sunset.getTime()) * (4 / 9));
        let arcl = Astronomy.Elongation(Astronomy.Body.Moon, bestTime).elongation * Math.PI / 180;
        
        // calculate arcv
        let moonVector = Astronomy.RotateVector(Astronomy.Rotation_EQJ_EQD(bestTime), Astronomy.GeoVector(Astronomy.Body.Moon, bestTime, true));
        let moonRa = (Math.atan2(moonVector.y, moonVector.x) * 12 / Math.PI + 24) % 24;
        let moonDec = Math.atan2(moonVector.z, Math.hypot(moonVector.x, moonVector.y)) * Astronomy.RAD2DEG;
        let sunVector = Astronomy.RotateVector(Astronomy.Rotation_EQJ_EQD(bestTime), Astronomy.GeoVector(Astronomy.Body.Sun, bestTime, true));
        let sunRa = (Math.atan2(sunVector.y, sunVector.x) * 12 / Math.PI + 24) % 24;
        let sunDec = Math.atan2(sunVector.z, Math.hypot(sunVector.x, sunVector.y)) * Astronomy.RAD2DEG;
        let moonAltitude= Astronomy.Horizon(bestTime, this.observer, moonRa, moonDec, false).altitude;
        let arcv = moonAltitude - Astronomy.Horizon(bestTime, this.observer, sunRa, sunDec, false).altitude;
		
        // Calculate W
        moonVector = Astronomy.GeoVector(Astronomy.Body.Moon, bestTime, true);
        let obsVector = Astronomy.ObserverVector(bestTime, this.observer, false);
        let moonDistance = Math.hypot(moonVector.x - obsVector.x, moonVector.y - obsVector.y, moonVector.z - obsVector.z) * 149597870.7;
        let SD = Math.asin(1737.4 / moonDistance) * 60 * 180 / Math.PI;
        let w = SD * (1 - Math.cos(arcl));
        
        // calculate q
        let q = (arcv - (11.8371 - 6.3226 * w + 0.7319 * w**2 - 0.1018 * w**3)) / 10;
        
        // recalculate arcv and w to be topocentric as Odeh requires
        moonVector = Astronomy.Equator(Astronomy.Body.Moon, bestTime, this.observer, true, true)
        sunVector = Astronomy.Equator(Astronomy.Body.Sun, bestTime, this.observer, true, true)
        arcv = Astronomy.Horizon(bestTime, this.observer, moonVector.ra, moonVector.dec, false).altitude - Astronomy.Horizon(bestTime, this.observer, sunVector.ra, sunVector.dec, false).altitude
        arcl = Math.acos(Math.max(-1, Math.min(1,
            Math.sin(moonVector.dec * Math.PI / 180) *
            Math.sin(sunVector.dec * Math.PI / 180) +
            Math.cos(moonVector.dec * Math.PI / 180) *
            Math.cos(sunVector.dec * Math.PI / 180) *
            Math.cos((moonVector.ra - sunVector.ra) * 15 * Math.PI / 180)
        )));

        moonDistance = moonVector.dist * 149597870.7;
        SD = Math.asin(1737.4 / moonDistance) * 60 * 180 / Math.PI;
        w = SD * (1 - Math.cos(arcl));
        
        let v = arcv - (-0.1018 * w**3 + 0.7319 * w**2 - 6.3226 * w + 7.1651);
        
        return {q, v}
    }
	addDays(date, days) {
		date = new Date(Date.UTC(
            date.getUTCFullYear(),
            date.getUTCMonth(),
            date.getUTCDate(),
            date.getUTCHours(),
            date.getUTCMinutes(),
            date.getUTCSeconds(),
            date.getUTCMilliseconds() 	
        ))
		date.setUTCDate(date.getUTCDate() + days);
		return date;
	}
	addHoliday(name, date, type, link) {
		date = new Date(date);
        
		let asdate = this.ConvertDate(date);
		this.Holidays.push({ Name: name, Type: type, Link: link, ModernDate: date, AngloSaxonDate: asdate });
	}
	ConvertDate(date) {
	    date = new Date(Date.UTC(
            date.getUTCFullYear(),
            date.getUTCMonth(),
            date.getUTCDate()
        ));
        
	    let month;
	    for (let m of this.Months) {
	        if (this.IsBetween(date, m.NewMoon, m.NextNewMoon)) {
	            month = m;
	            break;
	        }
	    }
        if (!month) {
            if (date > this.Months[this.Months.length - 1].NewMoon) {
                month = {Name: "Æfterra Ġēola", NewMoon: this.getNewMoon(this.Months[this.Months.length - 1].FullMoon)};
            } else if (date < this.Months[0].NewMoon) {
                let d = date;
                d = this.addDays(d, -45)
                let lastNewMoon = this.getNewMoon(d);
                month = {Name: "Ærra Ġēola", NewMoon: lastNewMoon};
            } else {
                throw new Error(
                    "No month found for " + date.toISOString() +
                    "; calendar year " + this.Year
                );
            }
        }
        let newMoon = new Date(Date.UTC(
            month.NewMoon.getUTCFullYear(), 
            month.NewMoon.getUTCMonth(), 
            month.NewMoon.getUTCDate()
        ));
        let day = Math.round((date.getTime() - newMoon.getTime()) / 86400000) + 1;
	    let asDate = "the " + this.getOrdinal(day) + " of " + month.Name;
		return asDate;
	}
	calculateMothersNight(days) {
		return this.addDays(this.WinterSolstice, days);
	}
    IsBetween(date, beginRange, endRange) {
        const day = Date.UTC(
            date.getUTCFullYear(),
            date.getUTCMonth(),
            date.getUTCDate()
        );
        const begin = Date.UTC(
            beginRange.getUTCFullYear(),
            beginRange.getUTCMonth(),
            beginRange.getUTCDate()
        );
        const end = Date.UTC(
            endRange.getUTCFullYear(),
            endRange.getUTCMonth(),
            endRange.getUTCDate()
        );
    
        return begin <= day && day < end;
    }

	getOrdinal(n) {
		let str = "";
		if (n % 100 < 20 && n % 100 > 10) {
			str = String(n) + "th";
		} else if (n % 10 == 1) {
			str = String(n) + "st";
		} else if (n % 10 == 2) {
			str = String(n) + "nd";
		} else if (n % 10 == 3) {
			str = String(n) + "rd";
		} else {
			str = String(n) + "th";
		}
		return str;
	}
	calculateLastDay() {
		return new Date(this.addDays(this.Months[this.Months.length - 1], -1));
	}
	calculateHumanEraYear(yearCE) {
		var yearHE;
		if (yearCE == 0) {
			yearHE = 10000;
		} else if (yearCE < 0) {
			yearHE = 10001 - Math.abs(yearCE);
		} else {
			yearHE = 10000 + yearCE;
		}
		return yearHE;
	}
}
