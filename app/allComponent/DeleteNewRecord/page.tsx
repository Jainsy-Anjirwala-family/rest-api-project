"use client";
import { Button } from "primereact/button";
import { useEffect, useState } from "react";
import { fetchAllRecord, deleteAllRecord} from "../../ApiServiceList/allRestApi";
import { InputText } from "primereact/inputtext";
import _ from 'underscore';
import toast from "react-hot-toast";
import { Checkbox } from "primereact/checkbox";
import { ProgressSpinner } from "primereact/progressspinner";

export default function DeleteRecordPage() {
       const columns = [
              { field: "selectedCheckBox", header: "Select", typeOfCol: 'checkBox', className: 'w-per-10' },
              { field: "index", header: "ID", typeOfCol: 'text', className: 'w-per-10' },
              { field: "name", header: "Name", typeOfCol: 'text', className: 'w-per-30', editableKey: 'isEditable' },
              { field: "email", header: "Email", typeOfCol: 'text', className: 'w-per-30', editableKey: 'isEditable' }
        ];
      const [responseData, setResponseData] = useState({
          dataSrc: [],
          'deleteLoading': false,
          'loading': false,          
          'notRecordFound': false,
      });
    function createDataSource(event?:any) { 
        switch (event.eventType) {
            case 'storeBackupData':
                event?.eventData?.data?.length > 0 ?
                setResponseData({
                  ...responseData,
                    dataSrc :  event.eventData.data.map((item:any, index:number) => { 
                        return { ...item, index: index + 1, isEditable: false, selectedCheckBox: false };
                    }),
                    'loading': false,
                    'notRecordFound': false
                }): null;
            break;
            case 'updateCheckBox':
              console.log('updateCheckBox',event);
              setResponseData((prev:any) => {{
                  const updatedDataSrc = prev.dataSrc.map((item:any, idx:number) => {
                    if (idx === event?.rowIndex) { 
                      return { ...item, [event?.colField?.field]: event?.emitevent?.checked };
                    }
                    return item;
                  });
                  return { ...prev, dataSrc: updatedDataSrc };
                }});
              setResponseData({
                  ...responseData,
                  dataSrc: event?.dataSrc.map((item:any)=>{
                    item['selectedCheckBox'] = item?.id === event?.eventData?.id ? event?.emitevent?.checked : item['selectedCheckBox'];
                    return item;
                  })
              });
            break;
            case 'checkValidationCondition':
                if(event?.selectedDataSrc?.length > 0){
                const storedVal = _.compact(event.selectedDataSrc.map((item:any)=> {
                    const sameUSerEmail = _.find(event?.backupSrc, (ele:any)=> ele?.name && ele?.email && item?.name && item?.email && 
                  ele?.name.toString().toLowerCase() === item?.name.toString().toLowerCase() && ele?.email.toString().toLowerCase() === item?.email.toString().toLowerCase()) ? 
                  'same Email & User Already Exist': '';
                  const fetchBackupObj = _.find(event?.backupSrc, (ele:any)=> ele?.id && item?.id && ele?.id === item?.id);
                  const fetchmainObj = _.find(event?.mainDataSrc, (ele:any)=> ele?.id && item?.id && ele?.id === item?.id);
                  const httpUrlContain = item?.name && /^https?:\/\/.+/i.test(item?.name.toString().toLowerCase()) ? "Invalid User Name" : [undefined,null,""].includes(item?.name) ? 'Enter User Name': '';
                  const emailContain = item?.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(item?.email.toString().toLowerCase()) ? "Invalid Email Address" : [undefined,null,""].includes(item?.email) ? 'Enter Email Address': '';
                  const doesntModify = item?.name && item?.email && fetchBackupObj?.name.toString().toLowerCase() === item?.name.toString().toLowerCase() 
                                      && fetchBackupObj?.email.toString().toLowerCase() === item?.email.toString().toLowerCase() ? "Doesn't Modify Record !" : '';
                  const validationText = `${sameUSerEmail ? sameUSerEmail : ''}${httpUrlContain && sameUSerEmail ? ','+httpUrlContain : httpUrlContain ? httpUrlContain : ''}`.trim();
                  const otherValidationText = `${emailContain ? emailContain : ''}${doesntModify && emailContain ? ','+doesntModify : doesntModify ? doesntModify : ''}`.trim();
                  item['validationMsg'] = `${validationText ? validationText : ''}${otherValidationText && validationText ? ','+otherValidationText : otherValidationText ? otherValidationText: ''}`.trim();
                  fetchmainObj['validationMsg'] = item['validationMsg'] ?  item['validationMsg']: '';
                  fetchmainObj['redTextClass'] = item['validationMsg'] ? 'font-color-val-red' : null;
                  return (sameUSerEmail || httpUrlContain || emailContain || doesntModify) ? item: null;
                  }));
                  setResponseData({
                      ...responseData,
                      dataSrc: event?.mainDataSrc,
                  });
                return storedVal.length > 0 ? false: true;
                } else{
                  return false;
                }
            break;
            case 'fetchAllRecordData':
              setResponseData({
                ...responseData,
                'loading': true,
              });
              fetchAllRecord().then((res: any) =>{res?.data?.length > 0 ? createDataSource({'eventType': 'storeBackupData','eventData': res}) : 
              setResponseData({...responseData,dataSrc: [],'deleteLoading': false, 'loading': false ,'notRecordFound': true});}, 
              (error: any) => {setResponseData({...responseData,dataSrc: [],'deleteLoading': false, 'loading': false ,'notRecordFound': true}) });
            break;
            case 'deleteBtnForData':
              setResponseData({
                ...responseData,
                'deleteLoading': true,
              });
              const filterData = event.eventData.filter((item:any) => item.selectedCheckBox);
              const payload = {
                  'ids': filterData.map((item:any)=> item.id),
              };
              deleteAllRecord(payload).then((res:any)=>{
                  toast.success('Record Deleted Successfully');
                  createDataSource({'eventType': 'fetchAllRecordData'});
              }, 
              (error:any)=>{toast.error('Failed to Delete Record');
                  setResponseData({
                    ...responseData,
                    'deleteLoading': false,
                  });
              });
            break;
          }
        }
      useEffect(() => {createDataSource({'eventType': 'fetchAllRecordData'})}, [ ]);
  return (
    <div className="bg-sys-img-style">
       {responseData?.dataSrc?.length > 0 ? (
      <Button icon="pi pi-trash"   loading={responseData?.deleteLoading}
      className="p-button-danger border-radius-px-10 marg-per-l-5 marg-per-t-2 marg-per-b-2" onClick={()=> createDataSource({'eventType': 'deleteBtnForData','eventData': responseData?.dataSrc})} />): null}
            {responseData?.dataSrc?.length > 0 ? (  
              <table className="marg-per-l-2 marg-per-t-2 w-per-90 bg-color-lightblue">
                <thead>
                  <tr>
                    {columns.map((col) => (
                      <th className={`${col.className} border-color-blackpadd-per-5 border-all-px-2 padd-per-t-1 padd-per-b-1 `} key={col.field}>
                        <span className="marg-per-l-5">
                        {col.header}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {responseData.dataSrc.map((row:any, rowIndex:number) => (
                    <tr key={rowIndex}>
                      {columns.map((col) => (
                        <td key={col.field} className="border-color-blackpadd-per-5 border-all-px-2 padd-per-t-1 padd-per-b-1">
                          {(col.typeOfCol === 'editable') || (col.editableKey && row[col.editableKey]) ? (
                            <InputText className="marg-per-l-5 marg-per-t-2 marg-per-b-2 w-per-80"
                              value={row[col.field]}/>
                          ) : col?.typeOfCol === 'checkBox' ? (
                            <Checkbox checked={row[col.field]} className="marg-per-l-10" onChange={(e) => {
                              createDataSource({'eventType': 'updateCheckBox', 'rowIndex': rowIndex, 'emitevent': e, 'dataSrc': responseData?.dataSrc, 'eventData': row})
                            }} />
                          ): (
                          <span className={`marg-per-l-5 marg-per-t-2 marg-per-b-2 ${col.field === 'validationMsg' ? row['redTextClass'] : ''}`}>
                            {row[col.field]}
                          </span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>): responseData?.loading ? (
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