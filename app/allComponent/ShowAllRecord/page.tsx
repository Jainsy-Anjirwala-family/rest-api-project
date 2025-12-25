
"use client";
import { useEffect, useState } from "react";
import { fetchAllRecord} from "../../ApiServiceList/allRestApi";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { ProgressSpinner } from "primereact/progressspinner";
export default function ShowAllRecord() {
     const columns = [
            { field: "index", header: "ID" },
            { field: "name", header: "Name" },
            { field: "email", header: "Email" },
        ];
    function createDataSource(event?:any) {
        const showRecordObj = event.data.map((item:any, index:number) => {
            item['index'] = index + 1;
            return item;
        });
        setShowRecordObj({...showRecordObj, 'dataSrc': showRecordObj, 'loading': false, 'notRecordFound': false });
    }
    const [showRecordObj, setShowRecordObj] = useState({
      'dataSrc': [],
      'loading': false,
      'notRecordFound': false,
    });
        useEffect(() => {
            setShowRecordObj({...showRecordObj, 'loading': true, 'notRecordFound': false });
            fetchAllRecord().then((res: any) =>{
              res?.data?.length > 0 ? createDataSource(res) : 
              setShowRecordObj({...showRecordObj, 'dataSrc': [], 'loading': false, 'notRecordFound': true});}, 
            (error: any) => {setShowRecordObj({...showRecordObj, 'dataSrc': [], 'loading': false, 'notRecordFound': true}); });
        }, [ ]);
  return (
    <div className="marg-per-l-5 marg-per-t-5 marg-per-r-5 col-11 custom-border-table bg-sys-img-style">
    {showRecordObj?.dataSrc?.length > 0 ? (  
         <DataTable className="border-all-px-2 bg-color-lightblue"
      value={showRecordObj.dataSrc}
      paginator
      rows={10}
      responsiveLayout="scroll"
      stripedRows
    >
     {columns.map((col) => (
        <Column
          key={col.field}
          field={col.field}
          header={col.header}
        />
      ))}
    </DataTable>): showRecordObj.loading ? (
              <div className="marg-per-r-45 marg-per-l-45">
                <ProgressSpinner
                    style={{ width: "100px", height: "500px" }}
                    strokeWidth="4"
                    animationDuration=".5s"
                  />
              </div>
                  ): null}
    </div>
  );
}