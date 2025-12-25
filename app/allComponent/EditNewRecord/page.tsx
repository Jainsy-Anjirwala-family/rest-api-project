"use client";
import { Button } from "primereact/button";
import { useEffect, useState } from "react";
import { fetchAllRecord, updateAllRecord} from "../../ApiServiceList/allRestApi";
import { InputText } from "primereact/inputtext";
import _ from 'underscore';
import toast from "react-hot-toast";
import { Checkbox } from "primereact/checkbox";
import { ProgressSpinner } from "primereact/progressspinner";

export default function EditRecordPage() {
       const columns = [
              { field: "selectedCheckBox", header: "Select", typeOfCol: 'checkBox', className: 'w-per-10' },
              { field: "index", header: "ID", typeOfCol: 'text', className: 'w-per-10' },
              { field: "name", header: "Name", typeOfCol: 'text', className: 'w-per-30', editableKey: 'isEditable' },
              { field: "email", header: "Email", typeOfCol: 'text', className: 'w-per-30', editableKey: 'isEditable' },
              { field: "validationMsg", header: "validation", typeOfCol: 'text', className: 'w-per-20' },
        ];
      const [responseData, setResponseData] = useState({
          dataSrc: [],
          backUpDataSrc: [],
          'addLoading': false,
          'saveLoading': false,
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
                    backUpDataSrc: event.eventData.data.map((item:any, index:number) => { 
                        return { ...item, index: index + 1, isEditable: false, selectedCheckBox: false };
                    }),
                }): null;
            break;
            case 'updateCheckBox':
              setResponseData((prev:any) => {{
                  const updatedDataSrc = prev.dataSrc.map((item:any, idx:number) => {
                    if (idx === event?.rowIndex) { 
                      return { ...item, [event?.colField?.field]: event?.emitevent?.checked };
                    }
                    return item;
                  });
                  return { ...prev, dataSrc: updatedDataSrc };
                }});
                const findObj = _.find(event.backUpDataSrc, (item:any)=> item?.id && event?.eventData?.id && item?.id === event?.eventData?.id && !event?.selectedCheckBox);
               const storeData = event?.dataSrc.map((item:any)=>{
                findObj ? item['email'] = findObj?.email : null;
                findObj ? item['name'] = findObj?.name : null;
                item['isEditable'] = item?.id === event?.eventData?.id ? !item['isEditable'] : item['isEditable'];
                item['selectedCheckBox'] = item['isEditable'];
                return item;
               });
                setResponseData({
                    ...responseData,
                    dataSrc: storeData,
                })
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
              setResponseData({...responseData,'loading': true,})
              fetchAllRecord().then((res: any) =>{res?.data?.length > 0 ? createDataSource({'eventType': 'storeBackupData','eventData': res}) : 
              setResponseData({...responseData,dataSrc: [],'saveLoading': false, 'loading': false });}, 
              (error: any) => {setResponseData({...responseData,dataSrc: [],'saveLoading': false, 'loading': false }) });
            break;
            case 'updateInputText':
              setResponseData((prev:any) => {{
                const updatedDataSrc = prev.dataSrc.map((item:any, idx:number) => {
                  if (idx === event?.rowIndex) { 
                    return { ...item, [event?.colField?.field]: event?.eventData?.target?.value };
                  }
                  return item;
                });
                return { ...prev, dataSrc: updatedDataSrc };
              }});
            break;
            case 'saveBtnForData':
              setResponseData({
                ...responseData,
                'saveLoading': true,
              });
              const selectedData = event.eventData.filter((item:any)=> item?.selectedCheckBox);
              if(createDataSource({'eventType': 'checkValidationCondition', 'selectedDataSrc': selectedData, 'mainDataSrc': event.eventData, 'backupSrc': responseData?.backUpDataSrc})){
                const payload = {
                  'users': selectedData.map((item:any)=>{ return { 'id': item?.id, 'name': item?.name.toString().trim(), 'email': item?.email.toString().trim() } })
                }
                updateAllRecord(payload).then((res:any)=>{
                  res?.msgCode && res?.msgCode?.toString().includes('200') ?
                  createDataSource({'eventType': 'fetchAllRecordData'}): 
                  setResponseData({...responseData,'saveLoading': false,})
                },(error:any)=>{
                  setResponseData({...responseData,'saveLoading': false,});
                });
              }
            break;
          }
        }
      useEffect(() => {createDataSource({'eventType': 'fetchAllRecordData'})}, [ ]);
  return (
    <div className="bg-sys-img-style">
       {responseData?.dataSrc?.length > 0 ? (
      <Button icon="pi pi-save"   loading={responseData.saveLoading}
      className="border-radius-px-10 marg-per-l-5 marg-per-t-2 marg-per-b-2" onClick={()=> createDataSource({'eventType': 'saveBtnForData','eventData': responseData?.dataSrc, 'backupSrc': responseData?.backUpDataSrc})} />): null}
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
                              value={row[col.field]}
                              onChange={(e) => {
                                createDataSource({'eventType': 'updateInputText', 'eventData': e,'backupSrc': responseData?.backUpDataSrc, 'dataSrc': responseData?.dataSrc, 'row': row, 'rowIndex': rowIndex, 'colField': col})
                              }}
                            />
                          ) : col?.typeOfCol === 'checkBox' ? (
                            <Checkbox checked={row[col.field]} className="marg-per-l-10" onChange={(e) => {
                              createDataSource({'eventType': 'updateCheckBox', 'rowIndex': rowIndex, 'emitevent': e, 'dataSrc': responseData?.backUpDataSrc, 'eventData': row})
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